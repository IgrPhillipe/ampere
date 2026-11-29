package br.com.ampere.dto;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class ProjectDetailResponseDocsIntegrationTest {

  private static final String FIELDS = "$.components.schemas.ProjectDetailResponse.properties";

  @Autowired private MockMvc mockMvc;

  @Test
  void documentsTheJoinedStandardsAndTheFallbackOfTheirFixedDate() throws Exception {
    mockMvc
        .perform(get("/v3/api-docs"))
        .andExpect(status().isOk())
        .andExpect(
            jsonPath(FIELDS + ".applicableStandards.description")
                .value(containsString("par fixado no cálculo da versão 1")))
        .andExpect(
            jsonPath(FIELDS + ".standardsFixedAt.description")
                .value(containsString("submittedAt enquanto a versão 1 não está gravada")));
  }
}
