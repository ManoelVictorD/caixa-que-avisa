// caixa-que-avisa — implementação do núcleo (ver caixa.h).
#include "caixa.h"

#include <cmath>

namespace caixa {
namespace {
bool Positivo(float v) { return std::isfinite(v) && v > 0.0f; }
float Limitar(float v, float lo, float hi) {
  return v < lo ? lo : (v > hi ? hi : v);
}
}  // namespace

float AreaCm2(const Geometria& g) {
  if (!Positivo(g.altura_util_cm)) return 0.0f;
  if (g.cilindrica) {
    if (!Positivo(g.diametro_cm)) return 0.0f;
    const float r = g.diametro_cm / 2.0f;
    return 3.14159265f * r * r;
  }
  if (!Positivo(g.largura_cm) || !Positivo(g.comprimento_cm)) return 0.0f;
  return g.largura_cm * g.comprimento_cm;
}

float CapacidadeLitros(const Geometria& g) {
  return AreaCm2(g) * g.altura_util_cm / 1000.0f;
}

float LitrosPorAltura(float altura_agua_cm, const Geometria& g) {
  if (!std::isfinite(altura_agua_cm)) return 0.0f;
  return AreaCm2(g) * Limitar(altura_agua_cm, 0.0f, g.altura_util_cm) / 1000.0f;
}

bool AlturaDeDistancia(float distancia_cm, float altura_sensor_cm,
                       const Geometria& g, float* altura_cm) {
  if (altura_cm == nullptr || !std::isfinite(distancia_cm)) return false;
  if (!Positivo(altura_sensor_cm) || AreaCm2(g) <= 0.0f) return false;
  if (distancia_cm < kZonaMortaCm || distancia_cm > kAlcanceMaxCm) return false;
  if (distancia_cm > altura_sensor_cm) return false;
  *altura_cm = Limitar(altura_sensor_cm - distancia_cm, 0.0f, g.altura_util_cm);
  return true;
}

bool Mediana(const float* amostras, const bool* validas, int n, float* saida) {
  if (amostras == nullptr || validas == nullptr || saida == nullptr || n <= 0) {
    return false;
  }
  float buf[9];
  int m = 0;
  for (int i = 0; i < n && m < 9; ++i) {
    if (validas[i] && std::isfinite(amostras[i])) buf[m++] = amostras[i];
  }
  if (m == 0) return false;
  for (int i = 1; i < m; ++i) {  // insertion sort, m ≤ 9
    const float v = buf[i];
    int j = i - 1;
    while (j >= 0 && buf[j] > v) { buf[j + 1] = buf[j]; --j; }
    buf[j + 1] = v;
  }
  *saida = (m % 2 == 1) ? buf[m / 2] : (buf[m / 2 - 1] + buf[m / 2]) / 2.0f;
  return true;
}

float Percentual(float litros, float capacidade) {
  if (!Positivo(capacidade) || !std::isfinite(litros)) return 0.0f;
  return Limitar(litros / capacidade * 100.0f, 0.0f, 100.0f);
}

Estado Classificar(float pct) {
  if (!std::isfinite(pct)) return Estado::kSemSensor;
  if (pct <= kLimiarCriticoPct) return Estado::kCritico;
  if (pct <= kLimiarBaixoPct) return Estado::kBaixo;
  return Estado::kNormal;
}

Evento AlertaTracker::Update(bool tem_leitura, float pct) {
  if (!tem_leitura || !std::isfinite(pct)) {
    if (sem_sensor) return Evento::kNenhum;
    sem_sensor = true;
    return Evento::kSemSensor;
  }
  const bool voltou = sem_sensor;
  sem_sensor = false;
  const Estado anterior = estado;
  if (estado == Estado::kCritico) {
    if (pct >= kLimiarBaixoPct + kHisteresePct) estado = Estado::kNormal;
    else if (pct >= kLimiarCriticoPct + kHisteresePct) estado = Estado::kBaixo;
  } else if (estado == Estado::kBaixo) {
    if (pct <= kLimiarCriticoPct) estado = Estado::kCritico;
    else if (pct >= kLimiarBaixoPct + kHisteresePct) estado = Estado::kNormal;
  } else {
    estado = Classificar(pct);
  }
  if (estado == anterior) return voltou ? Evento::kSensorVoltou : Evento::kNenhum;
  if (estado == Estado::kCritico) return Evento::kEntrouCritico;
  if (estado == Estado::kBaixo) return Evento::kEntrouBaixo;
  return Evento::kVoltouNormal;
}

void ConsumoTracker::Update(uint64_t agora_ms, bool tem_leitura, float litros) {
  if (!tem_leitura || !std::isfinite(litros)) {
    tem_ultimo = false;  // buraco quebra o trecho, nunca vira consumo
    return;
  }
  if (tem_ultimo && agora_ms > ultimo_ms && agora_ms - ultimo_ms <= 360ULL * 60 * 1000) {
    if (litros < ultimo_litros) {
      queda_litros += ultimo_litros - litros;
      queda_ms += agora_ms - ultimo_ms;
    }
  }
  ultimo_litros = litros;
  ultimo_ms = agora_ms;
  tem_ultimo = true;
}

bool ConsumoTracker::LitrosPorHora(float* lph) const {
  if (lph == nullptr || queda_ms < 60ULL * 60 * 1000 || queda_litros <= 0) {
    return false;
  }
  *lph = static_cast<float>(queda_litros / (queda_ms / 3600000.0));
  return true;
}

bool AutonomiaHoras(float litros, float consumo_lph, float* horas) {
  if (horas == nullptr || !Positivo(consumo_lph)) return false;
  if (!std::isfinite(litros) || litros < 0.0f) return false;
  *horas = litros / consumo_lph;
  return true;
}

bool CorteTracker::Update(uint64_t agora_ms, bool tem_leitura, float litros) {
  if (!tem_leitura || !std::isfinite(litros)) return false;
  if (!iniciado) {
    iniciado = true;
    ultima_recarga_ms = agora_ms;
  }
  const float pct = Percentual(litros, capacidade);
  bool fechou = false;
  if (tem_ultimo && litros - ultimo_litros >= kRecargaMinLitros) {
    ultima_recarga_ms = agora_ms;
    if (corte_aberto) {
      corte_aberto = false;
      total_cortes++;
      ultimo_fechado_duracao_ms = agora_ms - corte_inicio_ms;
      ultimo_fechado_menor_pct = corte_menor_pct;
      fechou = true;
    }
  }
  if (tem_ultimo && std::fabs(litros - ultimo_litros) < 0.5f) {
    if (!mesmo_valor_ativo) {
      mesmo_valor_ativo = true;
      mesmo_valor_desde_ms = agora_ms;
    }
    nivel_travado = agora_ms - mesmo_valor_desde_ms >= 6ULL * 60 * 60 * 1000;
  } else {
    mesmo_valor_ativo = false;
    nivel_travado = false;
  }
  if (!corte_aberto && pct < 90.0f && agora_ms - ultima_recarga_ms >= kCorteMinMs) {
    corte_aberto = true;
    corte_inicio_ms = ultima_recarga_ms;
    corte_menor_pct = pct;
  }
  if (corte_aberto && pct < corte_menor_pct) corte_menor_pct = pct;
  ultimo_litros = litros;
  tem_ultimo = true;
  return fechou;
}

}  // namespace caixa
