// caixa-que-avisa — payload do webhook de alerta (lógica pura).
//
// JSON com escape real (nome da caixa com aspas não quebra nem injeta),
// valor inválido vira null e buffer pequeno RECUSA em vez de enviar
// JSON cortado. Timestamp + nonce persistido; a assinatura HMAC cobre
// "<timestamp>.<nonce>.<corpo>" e o receptor rejeita replay
// (janela de 5 min + nonce nunca repetido — docs/alerta-local.md).
#pragma once

#include <cmath>
#include <cstddef>
#include <cstdint>
#include <cstdio>
#include <cstring>

namespace caixa {

inline bool EscaparJson(const char* entrada, char* saida, std::size_t cap) {
  if (entrada == nullptr || saida == nullptr || cap == 0) return false;
  std::size_t o = 0;
  for (const unsigned char* p =
           reinterpret_cast<const unsigned char*>(entrada);
       *p != 0; ++p) {
    char buf[8];
    const char* trecho = buf;
    std::size_t n;
    switch (*p) {
      case '"': trecho = "\\\""; n = 2; break;
      case '\\': trecho = "\\\\"; n = 2; break;
      case '\b': trecho = "\\b"; n = 2; break;
      case '\f': trecho = "\\f"; n = 2; break;
      case '\n': trecho = "\\n"; n = 2; break;
      case '\r': trecho = "\\r"; n = 2; break;
      case '\t': trecho = "\\t"; n = 2; break;
      default:
        if (*p < 0x20) {
          n = static_cast<std::size_t>(
              std::snprintf(buf, sizeof(buf), "\\u%04x", *p));
        } else {
          buf[0] = static_cast<char>(*p);  // UTF-8 passa como está
          n = 1;
        }
        break;
    }
    if (o + n + 1 > cap) return false;
    std::memcpy(saida + o, trecho, n);
    o += n;
  }
  saida[o] = '\0';
  return true;
}

// Monta o corpo JSON do alerta de nível. litros/autonomia inválidos
// (sem leitura/sem estimativa) viram null. false = nada deve sair.
inline bool MontarPayloadAlerta(char* buf, std::size_t cap,
                                const char* evento, const char* caixa_nome,
                                bool tem_leitura, float litros, float pct,
                                bool tem_autonomia, float autonomia_h,
                                const char* horario, int64_t timestamp_epoch,
                                uint64_t nonce) {
  char evento_esc[64];
  char nome_esc[192];
  char horario_esc[64];
  char texto[320];
  char texto_esc[640];
  if (!EscaparJson(evento, evento_esc, sizeof(evento_esc)) ||
      !EscaparJson(caixa_nome, nome_esc, sizeof(nome_esc)) ||
      !EscaparJson(horario, horario_esc, sizeof(horario_esc))) {
    return false;
  }
  int tn;
  if (tem_leitura && std::isfinite(litros)) {
    tn = std::snprintf(texto, sizeof(texto),
                       "Caixa que Avisa: %s em %s (%.0f L, %.0f%%). "
                       "Confira a rede e economize.",
                       evento, caixa_nome, static_cast<double>(litros),
                       static_cast<double>(pct));
  } else {
    tn = std::snprintf(texto, sizeof(texto),
                       "Caixa que Avisa: %s em %s (sem leitura do sensor). "
                       "Confira sensor e energia.",
                       evento, caixa_nome);
  }
  if (tn < 0 || static_cast<std::size_t>(tn) >= sizeof(texto)) return false;
  if (!EscaparJson(texto, texto_esc, sizeof(texto_esc))) return false;
  char litros_buf[24];
  char pct_buf[24];
  char aut_buf[24];
  if (tem_leitura && std::isfinite(litros) && std::isfinite(pct)) {
    std::snprintf(litros_buf, sizeof(litros_buf), "%.0f",
                  static_cast<double>(litros));
    std::snprintf(pct_buf, sizeof(pct_buf), "%.1f", static_cast<double>(pct));
  } else {
    std::snprintf(litros_buf, sizeof(litros_buf), "null");
    std::snprintf(pct_buf, sizeof(pct_buf), "null");
  }
  if (tem_autonomia && std::isfinite(autonomia_h)) {
    std::snprintf(aut_buf, sizeof(aut_buf), "%.1f",
                  static_cast<double>(autonomia_h));
  } else {
    std::snprintf(aut_buf, sizeof(aut_buf), "null");
  }
  const int n = std::snprintf(
      buf, cap,
      "{\"evento\":\"%s\",\"caixa\":\"%s\",\"litros\":%s,"
      "\"percentual\":%s,\"autonomia_h\":%s,\"horario\":\"%s\","
      "\"timestamp_epoch\":%lld,\"nonce\":\"%llu\",\"texto\":\"%s\"}",
      evento_esc, nome_esc, litros_buf, pct_buf, aut_buf, horario_esc,
      static_cast<long long>(timestamp_epoch),
      static_cast<unsigned long long>(nonce), texto_esc);
  return n >= 0 && static_cast<std::size_t>(n) < cap;
}

inline bool MontarBaseAssinatura(char* buf, std::size_t cap,
                                 int64_t timestamp_epoch, uint64_t nonce,
                                 const char* corpo) {
  const int n = std::snprintf(buf, cap, "%lld.%llu.%s",
                              static_cast<long long>(timestamp_epoch),
                              static_cast<unsigned long long>(nonce), corpo);
  return n >= 0 && static_cast<std::size_t>(n) < cap;
}

}  // namespace caixa
