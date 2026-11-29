package br.com.ampere.security;

import static org.assertj.core.api.Assertions.assertThat;

import br.com.ampere.security.PdfSignatureVerifier.Inspection;
import br.com.ampere.security.PdfSignatureVerifier.Outcome;
import com.lowagie.text.Document;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.AcroFields;
import com.lowagie.text.pdf.PdfName;
import com.lowagie.text.pdf.PdfReader;
import com.lowagie.text.pdf.PdfWriter;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.OffsetDateTime;
import java.util.Arrays;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.junit.jupiter.api.Test;

class PdfSignatureTest {

  private static final SigningCredentials AMPERE = SigningCredentials.selfSigned("CN=AMPERE");
  private static final SigningCredentials OTHER = SigningCredentials.selfSigned("CN=Outro");
  private static final OffsetDateTime NOW = OffsetDateTime.parse("2026-11-28T10:00:00-03:00");

  private final PdfSignatureVerifier verifier = new PdfSignatureVerifier();

  @Test
  void aSignedPdfIsIntactAndNamesItsSigner() throws IOException {
    byte[] signed = new PdfSigner(AMPERE).sign(pdf(), NOW, "Emissão");

    Inspection inspection = verifier.inspect(signed);
    assertThat(inspection.outcome()).isEqualTo(Outcome.INTACT);
    assertThat(inspection.signerSha256()).isEqualTo(AMPERE.certificateSha256());

    AcroFields fields = new PdfReader(signed).getAcroFields();
    String name = fields.getSignedFieldNames().getFirst();
    assertThat(fields.getSignatureDictionary(name).getAsName(PdfName.SUBFILTER))
        .isEqualTo(PdfSigner.SUB_FILTER);
    assertThat(fields.getSignatureDictionary(name).getAsString(PdfName.NAME).toUnicodeString())
        .isEqualTo("AMPERE");
  }

  @Test
  void aByteChangedAfterTheSignatureBreaksIt() {
    byte[] signed = new PdfSigner(AMPERE).sign(pdf(), NOW, "Emissão");
    String text = new String(signed, StandardCharsets.ISO_8859_1);
    int title = text.indexOf("Memorial de teste");
    assertThat(title).isPositive();

    byte[] altered = signed.clone();
    altered[title] = 'X';

    assertThat(verifier.inspect(altered).outcome()).isEqualTo(Outcome.INVALID);
  }

  @Test
  void contentAppendedAfterTheSignatureIsNotCovered() {
    byte[] signed = new PdfSigner(AMPERE).sign(pdf(), NOW, "Emissão");
    byte[] appended = Arrays.copyOf(signed, signed.length + 1);
    appended[signed.length] = '\n';

    assertThat(verifier.inspect(appended).outcome()).isEqualTo(Outcome.INVALID);
  }

  @Test
  void anotherCertificateSignsIntactButIsNotTheAmpereOne() {
    Inspection inspection = verifier.inspect(new PdfSigner(OTHER).sign(pdf(), NOW, "Emissão"));

    assertThat(inspection.outcome()).isEqualTo(Outcome.INTACT);
    assertThat(inspection.signerSha256())
        .isEqualTo(OTHER.certificateSha256())
        .isNotEqualTo(AMPERE.certificateSha256());
  }

  @Test
  void anUnsignedPdfHasNoSignature() {
    assertThat(verifier.inspect(pdf()).outcome()).isEqualTo(Outcome.ABSENT);
  }

  @Test
  void aBrokenFileWithoutSignatureHasNone() {
    assertThat(verifier.inspect("%PDF-1.7 quebrado".getBytes(StandardCharsets.US_ASCII)).outcome())
        .isEqualTo(Outcome.ABSENT);
  }

  @Test
  void aByteRangeWhoseGapIsNotTheSignatureIsInvalid() {
    byte[] forged =
        "%PDF-1.7\n/ByteRange [0 10 20 5] /Contents <00> padding....\n"
            .getBytes(StandardCharsets.US_ASCII);

    assertThat(verifier.inspect(forged).outcome()).isEqualTo(Outcome.INVALID);
  }

  @Test
  void aSecondByteRangeMakesTheFileInvalidEvenWhenBothRangesHold() {
    PdfSigner signer = new PdfSigner(AMPERE);
    // Zero padded, so the copy in the reason keeps the length once it holds the real numbers.
    byte[] probe = signer.sign(pdf(), NOW, byteRange(0, 0, 0));
    long[] real = wholeRange(probe);
    byte[] signed = signer.sign(pdf(), NOW, byteRange(real[0], real[1], real[2]));
    assertThat(wholeRange(signed)).containsExactly(real);
    assertThat(byteRanges(signed)).isGreaterThan(1);

    assertThat(verifier.inspect(signed).outcome()).isEqualTo(Outcome.INVALID);
  }

  @Test
  void aCompressionBombIsReadWithoutExpandingIt() {
    byte[] bomb = FlateBomb.pdf(256);
    assertThat(bomb.length).isLessThan(2 * 1024 * 1024);

    assertThat(verifier.inspect(bomb).outcome()).isEqualTo(Outcome.ABSENT);
  }

  private static final Pattern BYTE_RANGE =
      Pattern.compile("/ByteRange\\s*\\[\\s*0\\s+(\\d+)\\s+(\\d+)\\s+(\\d+)\\s*\\]");

  private static String byteRange(long firstLength, long secondStart, long secondLength) {
    return String.format(
        "/ByteRange [0 %010d %010d %010d]", firstLength, secondStart, secondLength);
  }

  private static long[] wholeRange(byte[] signed) {
    Matcher matcher = BYTE_RANGE.matcher(new String(signed, StandardCharsets.ISO_8859_1));
    while (matcher.find()) {
      long[] range = {
        Long.parseLong(matcher.group(1)),
        Long.parseLong(matcher.group(2)),
        Long.parseLong(matcher.group(3))
      };
      if (range[1] + range[2] == signed.length) {
        return range;
      }
    }
    throw new AssertionError("Sem /ByteRange que cubra o arquivo.");
  }

  private static long byteRanges(byte[] signed) {
    return BYTE_RANGE.matcher(new String(signed, StandardCharsets.ISO_8859_1)).results().count();
  }

  private static byte[] pdf() {
    ByteArrayOutputStream output = new ByteArrayOutputStream();
    Document document = new Document();
    PdfWriter.getInstance(document, output).setCompressionLevel(0);
    document.open();
    document.add(new Paragraph("Memorial de teste"));
    document.close();

    return output.toByteArray();
  }
}
