// Testes nativos do núcleo da caixa (mesma semântica do simulador).
#include <cmath>
#include <unity.h>

#include "caixa.h"

using namespace caixa;

void setUp() {}
void tearDown() {}

static Geometria Cil() { return Geometria{true, 100.0f, 113.0f, 0, 0}; }
static Geometria Ret() { return Geometria{false, 80.0f, 0, 100.0f, 125.0f}; }

static void test_geometria() {
  TEST_ASSERT_FLOAT_WITHIN(1.0f, 1002.9f, CapacidadeLitros(Cil()));
  TEST_ASSERT_EQUAL_FLOAT(1000.0f, CapacidadeLitros(Ret()));
  TEST_ASSERT_EQUAL_FLOAT(500.0f, LitrosPorAltura(40.0f, Ret()));
  TEST_ASSERT_EQUAL_FLOAT(0.0f, LitrosPorAltura(-5.0f, Ret()));
  TEST_ASSERT_EQUAL_FLOAT(1000.0f, LitrosPorAltura(999.0f, Ret()));
  TEST_ASSERT_EQUAL_FLOAT(0.0f, LitrosPorAltura(NAN, Ret()));
  Geometria invalida{true, 0, 113.0f, 0, 0};
  TEST_ASSERT_EQUAL_FLOAT(0.0f, CapacidadeLitros(invalida));
}

static void test_distancia_eco_perdido() {
  float altura = -1;
  TEST_ASSERT_TRUE(AlturaDeDistancia(60.0f, 110.0f, Cil(), &altura));
  TEST_ASSERT_EQUAL_FLOAT(50.0f, altura);
  TEST_ASSERT_FALSE(AlturaDeDistancia(NAN, 110.0f, Cil(), &altura));
  TEST_ASSERT_FALSE(AlturaDeDistancia(10.0f, 110.0f, Cil(), &altura));
  TEST_ASSERT_FALSE(AlturaDeDistancia(500.0f, 110.0f, Cil(), &altura));
  TEST_ASSERT_FALSE(AlturaDeDistancia(120.0f, 110.0f, Cil(), &altura));
  TEST_ASSERT_FALSE(AlturaDeDistancia(60.0f, 0, Cil(), &altura));
}

static void test_mediana_ruido() {
  float amostras[5] = {50, 51, 49, 90, 0};
  bool validas[5] = {true, true, true, true, false};
  float saida = 0;
  TEST_ASSERT_TRUE(Mediana(amostras, validas, 5, &saida));
  TEST_ASSERT_EQUAL_FLOAT(50.5f, saida);
  bool nenhuma[2] = {false, false};
  TEST_ASSERT_FALSE(Mediana(amostras, nenhuma, 2, &saida));
}

static void test_histerese() {
  AlertaTracker t;
  TEST_ASSERT_EQUAL_INT((int)Evento::kNenhum, (int)t.Update(true, 80));
  TEST_ASSERT_EQUAL_INT((int)Evento::kEntrouBaixo, (int)t.Update(true, 30));
  TEST_ASSERT_EQUAL_INT((int)Evento::kNenhum, (int)t.Update(true, 33));
  TEST_ASSERT_EQUAL_INT((int)Evento::kVoltouNormal, (int)t.Update(true, 35));
  TEST_ASSERT_EQUAL_INT((int)Evento::kEntrouCritico, (int)t.Update(true, 14));
  TEST_ASSERT_EQUAL_INT((int)Evento::kNenhum, (int)t.Update(true, 18));
  TEST_ASSERT_EQUAL_INT((int)Evento::kEntrouBaixo, (int)t.Update(true, 21));
  TEST_ASSERT_EQUAL_INT((int)Evento::kSemSensor, (int)t.Update(false, 0));
  TEST_ASSERT_EQUAL_INT((int)Evento::kSensorVoltou, (int)t.Update(true, 22));
  TEST_ASSERT_EQUAL_INT((int)Estado::kBaixo, (int)t.estado);
}

static void test_consumo_autonomia() {
  ConsumoTracker c;
  c.Update(0, true, 900);
  c.Update(3600000ULL, true, 850);
  c.Update(7200000ULL, true, 800);
  float lph = 0;
  TEST_ASSERT_TRUE(c.LitrosPorHora(&lph));
  TEST_ASSERT_FLOAT_WITHIN(0.01f, 50.0f, lph);
  float horas = 0;
  TEST_ASSERT_TRUE(AutonomiaHoras(500, lph, &horas));
  TEST_ASSERT_FLOAT_WITHIN(0.01f, 10.0f, horas);
  TEST_ASSERT_FALSE(AutonomiaHoras(500, 0, &horas));
  ConsumoTracker vazio;
  TEST_ASSERT_FALSE(vazio.LitrosPorHora(&lph));
}

static void test_corte_e_travado() {
  CorteTracker t;
  t.capacidade = 1000.0f;
  for (int i = 0; i <= 6; ++i) {
    TEST_ASSERT_FALSE(t.Update(i * 1800000ULL, true, 800.0f - i * 20.0f));
  }
  TEST_ASSERT_TRUE(t.corte_aberto);
  TEST_ASSERT_TRUE(t.Update(7 * 1800000ULL, true, 950.0f));
  TEST_ASSERT_EQUAL_UINT32(1, t.total_cortes);
  CorteTracker travado;
  travado.capacidade = 1000.0f;
  for (int i = 0; i <= 14; ++i) travado.Update(i * 1800000ULL, true, 500.0f);
  TEST_ASSERT_TRUE(travado.nivel_travado);
}

int main(int, char**) {
  UNITY_BEGIN();
  RUN_TEST(test_geometria);
  RUN_TEST(test_distancia_eco_perdido);
  RUN_TEST(test_mediana_ruido);
  RUN_TEST(test_histerese);
  RUN_TEST(test_consumo_autonomia);
  RUN_TEST(test_corte_e_travado);
  return UNITY_END();
}
