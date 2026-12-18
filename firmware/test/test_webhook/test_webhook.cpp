// Payload do webhook: escape JSON, null sem leitura, recusa truncado.
#include <cstring>
#include <unity.h>

#include "webhook.h"

using namespace caixa;

void setUp() {}
void tearDown() {}

static void test_payload_com_leitura_e_escape() {
  char buf[1024];
  TEST_ASSERT_TRUE(MontarPayloadAlerta(
      buf, sizeof(buf), "nivel-baixo", "Caixa \"praia\" \\ teste", true,
      250.0f, 25.0f, true, 10.5f, "2026-12-18T10:00:00-03:00", 1799999999,
      42));
  TEST_ASSERT_NOT_NULL(strstr(buf, "\\\"praia\\\""));
  TEST_ASSERT_NOT_NULL(strstr(buf, "\"litros\":250"));
  TEST_ASSERT_NOT_NULL(strstr(buf, "\"autonomia_h\":10.5"));
  TEST_ASSERT_NOT_NULL(strstr(buf, "\"nonce\":\"42\""));
}

static void test_payload_sem_leitura_vira_null() {
  char buf[1024];
  TEST_ASSERT_TRUE(MontarPayloadAlerta(buf, sizeof(buf), "sem-sensor",
                                       "Caixa", false, 0, 0, false, 0,
                                       "sem-horario-ntp", 0, 7));
  TEST_ASSERT_NOT_NULL(strstr(buf, "\"litros\":null"));
  TEST_ASSERT_NOT_NULL(strstr(buf, "\"autonomia_h\":null"));
}

static void test_buffer_pequeno_recusa() {
  char buf[32];
  TEST_ASSERT_FALSE(MontarPayloadAlerta(buf, sizeof(buf), "nivel-critico",
                                        "Caixa", true, 100, 10, false, 0,
                                        "agora", 1, 1));
  char base[16];
  TEST_ASSERT_FALSE(MontarBaseAssinatura(base, sizeof(base), 1799999999, 42,
                                         "corpo-longo-demais"));
  char base_ok[128];
  TEST_ASSERT_TRUE(MontarBaseAssinatura(base_ok, sizeof(base_ok), 100, 3,
                                        "{}"));
  TEST_ASSERT_EQUAL_STRING("100.3.{}", base_ok);
}

int main(int, char**) {
  UNITY_BEGIN();
  RUN_TEST(test_payload_com_leitura_e_escape);
  RUN_TEST(test_payload_sem_leitura_vira_null);
  RUN_TEST(test_buffer_pequeno_recusa);
  return UNITY_END();
}
