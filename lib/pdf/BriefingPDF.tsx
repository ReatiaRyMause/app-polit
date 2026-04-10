import React from "react";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { base, colors } from "./styles";

interface BriefingData {
  candidato: string;
  partido?: string;
  fecha: string;
  legitimidad: number;
  sentimiento: number;
  totalMenciones: number;
  resumen: string;
  temasCalientes: string[];
  recomendaciones: string[];
  discursoSugerido: string;
  alertas: string[];
  keywords: { palabra: string; urgencia: number }[];
}

const s = StyleSheet.create({
  scoreBox: {
    flex: 1, backgroundColor: colors.card, borderRadius: 8,
    padding: 12, alignItems: "center", borderWidth: 1, borderColor: colors.border,
  },
  scoreNum: { fontSize: 28, fontFamily: "Helvetica-Bold" },
  tag: {
    backgroundColor: "#1e1b4b", borderRadius: 4, paddingHorizontal: 8,
    paddingVertical: 3, marginRight: 6, marginBottom: 6,
  },
  tagText: { fontSize: 9, color: colors.primary },
  bullet: { flexDirection: "row", gap: 6, marginBottom: 6 },
  dot: { width: 4, height: 4, borderRadius: 2, marginTop: 4, flexShrink: 0 },
  kwRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 5 },
  kwBar: { flex: 1, height: 5, borderRadius: 3, backgroundColor: colors.border },
});

function urgColor(u: number) {
  return u >= 8 ? colors.red : u >= 6 ? colors.yellow : colors.green;
}

export function BriefingPDF({ data }: { data: BriefingData }) {
  const sentColor = data.sentimiento >= 0 ? colors.green : data.sentimiento > -0.3 ? colors.yellow : colors.red;
  const legColor  = data.legitimidad >= 60 ? colors.green : data.legitimidad >= 40 ? colors.yellow : colors.red;

  return (
    <Document>
      <Page size="A4" style={base.page}>
        {/* Header */}
        <View style={base.header}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View style={base.logo}><Text style={base.logoText}>IP</Text></View>
            <View>
              <Text style={base.title}>Briefing Ejecutivo</Text>
              <Text style={base.subtitle}>Inteligencia Política Integral · {data.fecha}</Text>
            </View>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ fontSize: 13, fontFamily: "Helvetica-Bold", color: colors.text }}>{data.candidato}</Text>
            {data.partido && <Text style={{ fontSize: 9, color: colors.muted }}>{data.partido}</Text>}
          </View>
        </View>

        {/* KPIs */}
        <View style={[base.section]}>
          <Text style={base.sectionTitle}>Indicadores Clave</Text>
          <View style={base.row}>
            <View style={s.scoreBox}>
              <Text style={base.label}>Legitimidad</Text>
              <Text style={[s.scoreNum, { color: legColor }]}>{data.legitimidad}</Text>
              <Text style={{ fontSize: 8, color: colors.muted }}>/ 100</Text>
            </View>
            <View style={s.scoreBox}>
              <Text style={base.label}>Sentimiento</Text>
              <Text style={[s.scoreNum, { color: sentColor }]}>
                {data.sentimiento > 0 ? "+" : ""}{data.sentimiento.toFixed(2)}
              </Text>
              <Text style={{ fontSize: 8, color: colors.muted }}>-1 a +1</Text>
            </View>
            <View style={s.scoreBox}>
              <Text style={base.label}>Menciones</Text>
              <Text style={[s.scoreNum, { color: colors.primary }]}>{data.totalMenciones}</Text>
              <Text style={{ fontSize: 8, color: colors.muted }}>últimas 24h</Text>
            </View>
          </View>
        </View>

        {/* Resumen */}
        <View style={base.section}>
          <Text style={base.sectionTitle}>Situación Actual</Text>
          <View style={base.card}>
            <Text style={{ fontSize: 10, color: colors.text, lineHeight: 1.6 }}>{data.resumen}</Text>
          </View>
        </View>

        {/* Temas + Recomendaciones */}
        <View style={[base.row, base.section]}>
          <View style={base.col}>
            <Text style={base.sectionTitle}>Temas Calientes</Text>
            <View style={base.card}>
              {data.temasCalientes.map((t, i) => (
                <View key={i} style={s.bullet}>
                  <View style={[s.dot, { backgroundColor: colors.yellow }]} />
                  <Text style={{ fontSize: 9, color: colors.text, flex: 1 }}>{t}</Text>
                </View>
              ))}
            </View>
          </View>
          <View style={base.col}>
            <Text style={base.sectionTitle}>Acciones Recomendadas</Text>
            <View style={base.card}>
              {data.recomendaciones.map((r, i) => (
                <View key={i} style={s.bullet}>
                  <View style={[s.dot, { backgroundColor: colors.green }]} />
                  <Text style={{ fontSize: 9, color: colors.text, flex: 1 }}>{r}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Keywords */}
        {data.keywords.length > 0 && (
          <View style={base.section}>
            <Text style={base.sectionTitle}>Keywords por Urgencia</Text>
            <View style={base.card}>
              {data.keywords.slice(0, 6).map((k, i) => (
                <View key={i} style={s.kwRow}>
                  <Text style={{ fontSize: 9, color: colors.text, width: 120 }}>{k.palabra}</Text>
                  <View style={[s.kwBar]}>
                    <View style={{ width: `${k.urgencia * 10}%`, height: 5, borderRadius: 3, backgroundColor: urgColor(k.urgencia) }} />
                  </View>
                  <Text style={{ fontSize: 9, color: urgColor(k.urgencia), width: 20, textAlign: "right" }}>{k.urgencia}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Discurso */}
        {data.discursoSugerido && (
          <View style={base.section}>
            <Text style={base.sectionTitle}>Discurso Sugerido</Text>
            <View style={[base.card, { borderColor: colors.primary, borderLeftWidth: 3 }]}>
              <Text style={{ fontSize: 10, color: "#a5b4fc", lineHeight: 1.6, fontStyle: "italic" }}>
                "{data.discursoSugerido}"
              </Text>
            </View>
          </View>
        )}

        {/* Alertas */}
        {data.alertas.length > 0 && (
          <View style={base.section}>
            <Text style={base.sectionTitle}>Alertas Estratégicas</Text>
            <View style={[base.card, { borderColor: colors.red }]}>
              {data.alertas.map((a, i) => (
                <View key={i} style={s.bullet}>
                  <View style={[s.dot, { backgroundColor: colors.red }]} />
                  <Text style={{ fontSize: 9, color: "#fca5a5", flex: 1 }}>{a}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Footer */}
        <View style={base.footer} fixed>
          <Text style={base.footerText}>Inteligencia Política Integral — Confidencial</Text>
          <Text style={base.footerText}>{data.fecha}</Text>
        </View>
      </Page>
    </Document>
  );
}
