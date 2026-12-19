package com.sohel.ailms.ai.rag;

import com.sohel.ailms.exception.BadRequestException;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;

@Component
public class DocumentLoader {

    private static final Logger log = LoggerFactory.getLogger(DocumentLoader.class);

    public String loadDocument(String filename, byte[] contentBytes) {
        if (filename == null || contentBytes == null || contentBytes.length == 0) {
            return "";
        }

        String ext = getFileExtension(filename);

        try {
            return switch (ext) {
                case "pdf" -> extractFromPdf(contentBytes);
                case "docx" -> extractFromDocx(contentBytes);
                case "txt", "md", "markdown" -> new String(contentBytes, StandardCharsets.UTF_8);
                default -> throw new BadRequestException("Unsupported file format: ." + ext);
            };
        } catch (BadRequestException ex) {
            throw ex;
        } catch (Exception ex) {
            log.error("Failed to parse document '{}': {}", filename, ex.getMessage());
            throw new BadRequestException("Unable to parse " + ext.toUpperCase() + " document '" + filename + "'. Please ensure the file is valid and unencrypted.");
        }
    }

    private String extractFromPdf(byte[] bytes) throws Exception {
        try (PDDocument document = Loader.loadPDF(bytes)) {
            PDFTextStripper stripper = new PDFTextStripper();
            return stripper.getText(document);
        }
    }

    private String extractFromDocx(byte[] bytes) throws Exception {
        try (ByteArrayInputStream bis = new ByteArrayInputStream(bytes);
             XWPFDocument document = new XWPFDocument(bis)) {
            StringBuilder sb = new StringBuilder();
            for (XWPFParagraph p : document.getParagraphs()) {
                sb.append(p.getText()).append("\n");
            }
            return sb.toString();
        }
    }

    private String getFileExtension(String filename) {
        int dot = filename.lastIndexOf('.');
        return dot != -1 ? filename.substring(dot + 1).toLowerCase() : "";
    }
}
