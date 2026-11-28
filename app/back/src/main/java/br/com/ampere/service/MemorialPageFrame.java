package br.com.ampere.service;

import static br.com.ampere.service.MemorialPdfService.BORDER;
import static br.com.ampere.service.MemorialPdfService.FOOTER_FONT;
import static br.com.ampere.service.MemorialPdfService.GREEN;
import static br.com.ampere.service.MemorialPdfService.INK;
import static br.com.ampere.service.MemorialPdfService.MARGIN;
import static br.com.ampere.service.MemorialPdfService.QR_SIZE;
import static br.com.ampere.service.MemorialPdfService.SANS_SEMIBOLD;
import static br.com.ampere.service.MemorialPdfService.eyebrow;
import static br.com.ampere.service.MemorialPdfService.orEmpty;
import static br.com.ampere.service.MemorialPdfService.spaced;

import br.com.ampere.service.MemorialPdfService.Stamp;
import br.com.ampere.utils.BrazilianDateFormat;
import com.google.zxing.common.BitMatrix;
import com.lowagie.text.Document;
import com.lowagie.text.Element;
import com.lowagie.text.Phrase;
import com.lowagie.text.Rectangle;
import com.lowagie.text.pdf.ColumnText;
import com.lowagie.text.pdf.PdfAction;
import com.lowagie.text.pdf.PdfContentByte;
import com.lowagie.text.pdf.PdfGState;
import com.lowagie.text.pdf.PdfPageEventHelper;
import com.lowagie.text.pdf.PdfWriter;
import java.awt.Color;

/** Green brand bar on top and the identification of the version at the foot of every page. */
final class MemorialPageFrame extends PdfPageEventHelper {

  private final String protocol;
  private final Stamp stamp;

  MemorialPageFrame(String protocol, Stamp stamp) {
    this.protocol = protocol;
    this.stamp = stamp;
  }

  @Override
  public void onEndPage(PdfWriter writer, Document document) {
    Rectangle page = document.getPageSize();
    PdfContentByte canvas = writer.getDirectContent();

    canvas.saveState();
    canvas.setColorFill(GREEN);
    canvas.rectangle(0, page.getHeight() - 6, page.getWidth(), 6);
    canvas.fill();

    float footer = 40;
    boolean hasQr = stamp != null && stamp.url() != null;
    float right = page.getWidth() - MARGIN - (hasQr ? QR_SIZE + 10 : 0);
    canvas.setColorStroke(BORDER);
    canvas.setLineWidth(0.75f);
    canvas.moveTo(MARGIN, footer + 12);
    canvas.lineTo(right, footer + 12);
    canvas.stroke();
    canvas.restoreState();

    String identification = "AMPERE, protocolo " + orEmpty(protocol);
    String second;
    if (stamp == null) {
      identification += ", prévia";
      second = "Prévia sem validade e sem código de verificação";
      watermark(writer, page);
    } else {
      identification +=
          ", versão " + stamp.version() + ", " + BrazilianDateFormat.dateTime(stamp.issuedAt());
      second = "Código de verificação " + stamp.code();
      if (hasQr) {
        qrCode(canvas, page, stamp.url());
        ColumnText.showTextAligned(
            canvas, Element.ALIGN_LEFT, signedNotice(stamp), MARGIN, footer - 22, 0);
      }
    }

    ColumnText.showTextAligned(
        canvas,
        Element.ALIGN_LEFT,
        new Phrase(eyebrow(identification, FOOTER_FONT)),
        MARGIN,
        footer,
        0);
    ColumnText.showTextAligned(
        canvas,
        Element.ALIGN_LEFT,
        new Phrase(eyebrow(second, FOOTER_FONT)),
        MARGIN,
        footer - 11,
        0);
    ColumnText.showTextAligned(
        canvas,
        Element.ALIGN_RIGHT,
        new Phrase(eyebrow("Página " + writer.getPageNumber(), FOOTER_FONT)),
        right,
        footer,
        0);
  }

  /** The address keeps its case: the path is case sensitive. */
  private static Phrase signedNotice(Stamp stamp) {
    Phrase phrase =
        new Phrase(eyebrow("Assinado digitalmente. Conferência interna em ", FOOTER_FONT));
    phrase.add(spaced(shortPage(stamp), FOOTER_FONT, 0.6f));

    return phrase;
  }

  /** The verification page without the scheme and the query, short enough for the footer. */
  private static String shortPage(Stamp stamp) {
    String url = stamp.url();
    int query = url.indexOf('?');

    return (query < 0 ? url : url.substring(0, query)).replaceFirst("^https?://", "");
  }

  /** Drawn as vector modules, with a link over it for whoever reads the PDF on screen. */
  private static void qrCode(PdfContentByte canvas, Rectangle page, String url) {
    BitMatrix modules = MemorialQrCode.modules(url);
    float module = QR_SIZE / modules.getWidth();
    float left = page.getWidth() - MARGIN - QR_SIZE;
    float bottom = 12;

    canvas.saveState();
    canvas.setColorFill(Color.BLACK);
    for (int row = 0; row < modules.getHeight(); row++) {
      for (int column = 0; column < modules.getWidth(); column++) {
        if (modules.get(column, row)) {
          canvas.rectangle(
              left + column * module,
              bottom + (modules.getHeight() - 1 - row) * module,
              module,
              module);
        }
      }
    }
    canvas.fill();
    canvas.restoreState();
    canvas.setAction(new PdfAction(url), left, bottom, left + QR_SIZE, bottom + QR_SIZE);
  }

  private static void watermark(PdfWriter writer, Rectangle page) {
    PdfContentByte under = writer.getDirectContentUnder();
    PdfGState opacity = new PdfGState();
    opacity.setFillOpacity(0.08f);
    under.saveState();
    under.setGState(opacity);
    under.setColorFill(INK);
    under.beginText();
    under.setFontAndSize(SANS_SEMIBOLD, 110);
    under.showTextAligned(
        Element.ALIGN_CENTER, "PRÉVIA", page.getWidth() / 2, page.getHeight() / 2, 45);
    under.endText();
    under.restoreState();
  }
}
