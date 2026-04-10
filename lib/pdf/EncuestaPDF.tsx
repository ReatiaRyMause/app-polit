import React from "react";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { base, colors } from "./styles";

interface PreguntaResult {
  texto: string; tipo: string;
  opciones: string[];
  respuestas: any[];
}

interface EncuestaData {
  titulo: string; tipo: string; zona: string;
  fecha: string; totalRespuestas: number;
  preguntas: PreguntaResult[];
  porZona: { URBANA: number; RURAL: number; MIXTA: number };
}

const s = StyleSheet.create({
  statBox: {
    flex: 1, backgroundColor: colors.card, borderRadius: 8,
    padding: 10, alignItems: "center", borderWidth: 1, borderColor: colors.border,
  },
  statNum: { fontSize: 22, fontFamily: "Helvetica-Bold" },
  optRow:  { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 },
  optBar:  { flex: 1, height: 5, borderRadius: 3, backgroundColor: colors.border },
});

const OPTION_COLORS = [colors.primary, colors.green, colors.yellow, colors.red, "#8b5cf6", "#06b6d4"];

export function EncuestaPDF({ data }: { data: EncuestaData }) {
  return (
    <Document>
      <Page size="A4" style={base.page}>
        {/* Header */}
        <View style={base.header}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View style={base.logo}><Text style={base.logoText}>IP</Text></View>
            <View>
              <Text style={base.title}>Resultados de Encuesta</Text>
              <Text style={base.subtitle}>Inteligencia Política Integral · {data.fecha}</Text>
            </View>
          </View>
        </View>

        {/* Info encuesta */}
        <View style={[base.card, { marginBottom: 20 }]}>
          <Text style={{ fontSize: 13, fontFamily: "Helvetica-Bold", color: colors.text, marginBottom: 6 }}>
            {data.titulo}
          </Text>
          <View style={{ flexDirection: "row", gap: 12 }}>
            {[
              { label: "Tipo",  value: data.tipo },
              { label: "Zona",  value: data.zona },
              { label: "Fecha", value: data.fecha },
            ].map(({ label, value }) => (
              <View key={label}>
                <Text style={base.label}>{label}</Text>
                <Text style={{ fontSize: 9, color: colors.text }}>{value}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* KPIs */}
        <View style={[base.section]}>
          <Text style={base.sectionTitle}>Resumen</Text>
          <View style={base.row}>
            <View style={s.statBox}>
              <Text style={base.label}>Total respuestas</Text>
              <Text style={[s.statNum, { color: colors.text }]}>{data.totalRespuestas}</Text>
            </View>
            <View style={s.statBox}>
              <Text style={base.label}>Urbana</Text>
              <Text style={[s.statNum, { color: colors.blue }]}>{data.porZona.URBANA}</Text>
            </View>
            <View style={s.statBox}>
              <Text style={base.label}>Rural</Text>
              <Text style={[s.statNum, { color: colors.green }]}>{data.porZona.RURAL}</Text>
            </View>
            <View style={s.statBox}>
              <Text style={base.label}>Preguntas</Text>
              <Text style={[s.statNum, { color: colors.primary }]}>{data.preguntas.length}</Text>
            </View>
          </View>
        </View>

        {/* Resultados por pregunta */}
        <View style={base.section}>
          <Text style={base.sectionTitle}>Resultados por Pregunta</Text>
          {data.preguntas.map((p, i) => {
            const vals = p.respuestas.filter((v) => v != null && v !== "");
            if (!vals.length) return null;

            return (
              <View key={i} style={[base.card, { marginBottom: 10 }]}>
                <Text style={{ fontSize: 9, color: colors.muted, marginBottom: 2 }}>Pregunta {i + 1}</Text>
                <Text style={{ fontSize: 10, fontFamily: "Helvetica-Bold", color: colors.text, marginBottom: 8 }}>
                  {p.texto}
                </Text>

                {p.tipo === "ESCALA" && (() => {
                  const nums = vals.map(Number);
                  const avg  = nums.reduce((s, v) => s + v, 0) / nums.length;
                  const color = avg >= 7 ? colors.green : avg >= 4 ? colors.yellow : colors.red;
                  return (
                    <View>
                      <Text style={{ fontSize: 18, fontFamily: "Helvetica-Bold", color, marginBottom: 6 }}>
                        {avg.toFixed(1)} <Text style={{ fontSize: 9, color: colors.muted }}>/ 10 promedio</Text>
                      </Text>
                      <View style={base.barBg}>
                        <View style={[base.bar, { width: `${(avg / 10) * 100}%`, backgroundColor: color }]} />
                      </View>
                      <Text style={{ fontSize: 8, color: colors.muted, marginTop: 3 }}>{vals.length} respuestas</Text>
                    </View>
                  );
                })()}

                {(p.tipo === "SI_NO" || p.tipo === "OPCION_MULTIPLE") && (() => {
                  const opts = p.tipo === "SI_NO" ? ["Sí", "No"] : p.opciones;
                  return (
                    <View>
                      {opts.map((opt, oi) => {
                        const count = vals.filter((v) => String(v).toLowerCase() === opt.toLowerCase()).length;
                        const pct   = Math.round((count / vals.length) * 100);
                        return (
                          <View key={oi} style={s.optRow}>
                            <Text style={{ fontSize: 9, color: colors.text, width: 80 }}>{opt}</Text>
                            <View style={s.optBar}>
                              <View style={{ width: `${pct}%`, height: 5, borderRadius: 3, backgroundColor: OPTION_COLORS[oi % OPTION_COLORS.length] }} />
                            </View>
                            <Text style={{ fontSize: 9, color: OPTION_COLORS[oi % OPTION_COLORS.length], width: 30, textAlign: "right" }}>
                              {pct}%
                            </Text>
                          </View>
                        );
                      })}
                      <Text style={{ fontSize: 8, color: colors.muted, marginTop: 3 }}>{vals.length} respuestas</Text>
                    </View>
                  );
                })()}

                {p.tipo === "ABIERTA" && (
                  <View>
                    <Text style={{ fontSize: 9, color: colors.muted, marginBottom: 4 }}>{vals.length} respuestas abiertas. Muestra:</Text>
                    {vals.slice(0, 3).map((v, vi) => (
                      <Text key={vi} style={{ fontSize: 8, color: colors.text, marginBottom: 3, paddingLeft: 8, borderLeftWidth: 2, borderLeftColor: colors.primary }}>
                        "{String(v).slice(0, 120)}"
                      </Text>
                    ))}
                  </View>
                )}
              </View>
            );
          })}
        </View>

        <View style={base.footer} fixed>
          <Text style={base.footerText}>Inteligencia Política Integral — Confidencial</Text>
          <Text style={base.footerText}>{data.fecha}</Text>
        </View>
      </Page>
    </Document>
  );
}
