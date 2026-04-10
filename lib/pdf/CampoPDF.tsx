import React from "react";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { base, colors } from "./styles";

interface ZonaData {
  nombre: string; status: string;
  encuestador?: string | null; seccionElectoral?: string | null;
  notas?: string | null; fecha?: string | null;
}

interface CampoData {
  fecha: string;
  municipio?: string;
  zonas: ZonaData[];
}

const s = StyleSheet.create({
  statBox: {
    flex: 1, backgroundColor: colors.card, borderRadius: 8,
    padding: 12, alignItems: "center", borderWidth: 1, borderColor: colors.border,
  },
  statNum: { fontSize: 26, fontFamily: "Helvetica-Bold" },
  tableHeader: {
    flexDirection: "row", backgroundColor: "#0f172a",
    paddingVertical: 6, paddingHorizontal: 10,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  tableRow: {
    flexDirection: "row", paddingVertical: 7, paddingHorizontal: 10,
    borderBottomWidth: 1, borderBottomColor: "#1e293b",
  },
  th: { fontSize: 8, color: colors.muted, fontFamily: "Helvetica-Bold", textTransform: "uppercase" },
  td: { fontSize: 9, color: colors.text },
});

const STATUS_COLORS: Record<string, string> = {
  CENSADA:  colors.green,
  PENDIENTE: colors.yellow,
  ALERTA:   colors.red,
};

export function CampoPDF({ data }: { data: CampoData }) {
  const censadas  = data.zonas.filter((z) => z.status === "CENSADA").length;
  const pendientes = data.zonas.filter((z) => z.status === "PENDIENTE").length;
  const alertas   = data.zonas.filter((z) => z.status === "ALERTA").length;
  const cobertura = data.zonas.length > 0 ? Math.round((censadas / data.zonas.length) * 100) : 0;

  return (
    <Document>
      <Page size="A4" style={base.page}>
        {/* Header */}
        <View style={base.header}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View style={base.logo}><Text style={base.logoText}>IP</Text></View>
            <View>
              <Text style={base.title}>Reporte de Cobertura de Campo</Text>
              <Text style={base.subtitle}>
                Inteligencia Política Integral · {data.fecha}
                {data.municipio ? ` · ${data.municipio}` : ""}
              </Text>
            </View>
          </View>
        </View>

        {/* KPIs */}
        <View style={[base.section]}>
          <Text style={base.sectionTitle}>Resumen de Cobertura</Text>
          <View style={base.row}>
            {[
              { label: "Total Zonas",  value: data.zonas.length, color: colors.text },
              { label: "Censadas",     value: censadas,          color: colors.green },
              { label: "Pendientes",   value: pendientes,        color: colors.yellow },
              { label: "Alertas",      value: alertas,           color: colors.red },
              { label: "Cobertura",    value: `${cobertura}%`,   color: colors.primary },
            ].map(({ label, value, color }) => (
              <View key={label} style={s.statBox}>
                <Text style={base.label}>{label}</Text>
                <Text style={[s.statNum, { color }]}>{value}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Barra de progreso */}
        <View style={[base.section]}>
          <View style={base.barBg}>
            <View style={[base.bar, { width: `${cobertura}%`, backgroundColor: colors.green }]} />
          </View>
          <Text style={{ fontSize: 8, color: colors.muted, marginTop: 4 }}>
            {cobertura}% de cobertura completada
          </Text>
        </View>

        {/* Tabla de zonas */}
        <View style={base.section}>
          <Text style={base.sectionTitle}>Detalle por Zona</Text>
          <View style={[base.card, { padding: 0, overflow: "hidden" }]}>
            <View style={s.tableHeader}>
              <Text style={[s.th, { flex: 2 }]}>Zona</Text>
              <Text style={[s.th, { flex: 1 }]}>Sección</Text>
              <Text style={[s.th, { flex: 1 }]}>Estado</Text>
              <Text style={[s.th, { flex: 1.5 }]}>Encuestador</Text>
              <Text style={[s.th, { flex: 1 }]}>Fecha</Text>
            </View>
            {data.zonas.map((z, i) => (
              <View key={i} style={[s.tableRow, i % 2 === 0 ? {} : { backgroundColor: "#0f172a" }]}>
                <Text style={[s.td, { flex: 2 }]}>{z.nombre}</Text>
                <Text style={[s.td, { flex: 1, color: colors.muted }]}>{z.seccionElectoral ?? "—"}</Text>
                <Text style={[s.td, { flex: 1, color: STATUS_COLORS[z.status] ?? colors.muted }]}>{z.status}</Text>
                <Text style={[s.td, { flex: 1.5, color: colors.muted }]}>{z.encuestador ?? "—"}</Text>
                <Text style={[s.td, { flex: 1, color: colors.muted }]}>
                  {z.fecha ? new Date(z.fecha).toLocaleDateString("es-MX") : "—"}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Notas */}
        {data.zonas.some((z) => z.notas) && (
          <View style={base.section}>
            <Text style={base.sectionTitle}>Notas de Campo</Text>
            {data.zonas.filter((z) => z.notas).map((z, i) => (
              <View key={i} style={[base.card, { marginBottom: 6 }]}>
                <Text style={{ fontSize: 9, color: colors.primary, marginBottom: 3 }}>{z.nombre}</Text>
                <Text style={{ fontSize: 9, color: colors.muted }}>{z.notas}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={base.footer} fixed>
          <Text style={base.footerText}>Inteligencia Política Integral — Confidencial</Text>
          <Text style={base.footerText}>{data.fecha}</Text>
        </View>
      </Page>
    </Document>
  );
}
