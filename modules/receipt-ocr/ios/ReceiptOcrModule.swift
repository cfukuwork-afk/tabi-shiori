import ExpoModulesCore
import UIKit
import Vision
import PDFKit

// レシートの写真から文字を読み取る（iPhone の中だけで処理。通信・費用なし）
public class ReceiptOcrModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ReceiptOcr")

    AsyncFunction("pdfText") { (uri: String, promise: Promise) in
      let url = URL(string: uri) ?? URL(fileURLWithPath: uri)
      DispatchQueue.global(qos: .userInitiated).async {
        promise.resolve(ReceiptOcrModule.pdfText(url))
      }
    }

    AsyncFunction("recognize") { (uri: String, promise: Promise) in
      let url = URL(string: uri) ?? URL(fileURLWithPath: uri)
      guard let data = try? Data(contentsOf: url),
            let image = UIImage(data: data),
            let cgImage = image.cgImage else {
        promise.reject("E_IMAGE", "Could not load the image")
        return
      }

      let request = VNRecognizeTextRequest { req, error in
        if let error = error {
          promise.reject("E_OCR", error.localizedDescription)
          return
        }
        let observations = (req.results as? [VNRecognizedTextObservation]) ?? []
        var lines: [[String: Any]] = []
        for o in observations {
          guard let c = o.topCandidates(1).first else { continue }
          let b = o.boundingBox // 左下が原点・0〜1
          lines.append([
            "text": c.string,
            "x": Double(b.minX),
            "y": Double(1 - b.maxY),
            "w": Double(b.width),
            "h": Double(b.height),
          ])
        }
        promise.resolve(lines)
      }
      request.recognitionLevel = .accurate
      request.usesLanguageCorrection = true
      if #available(iOS 16.0, *) {
        request.automaticallyDetectsLanguage = true
      }
      let wanted = ["ja-JP", "en-US", "en-GB", "ko-KR", "zh-Hans", "zh-Hant", "fr-FR", "de-DE", "es-ES", "it-IT", "pt-BR"]
      let supported = (try? request.supportedRecognitionLanguages()) ?? []
      let langs = wanted.filter { supported.contains($0) }
      if !langs.isEmpty {
        request.recognitionLanguages = langs
      }

      let handler = VNImageRequestHandler(cgImage: cgImage, orientation: ReceiptOcrModule.orientation(image.imageOrientation), options: [:])
      DispatchQueue.global(qos: .userInitiated).async {
        do {
          try handler.perform([request])
        } catch {
          promise.reject("E_OCR", error.localizedDescription)
        }
      }
    }
  }

  // PDF の文字を読む（iPhone の中だけ）。文字が入っていない PDF（スキャン・画像だけ）は、ページを画像にして文字認識する
  static func pdfText(_ url: URL) -> String? {
    guard let doc = PDFDocument(url: url) else { return nil }
    let n = min(doc.pageCount, 12)
    var text = ""
    for i in 0..<n {
      if let s = doc.page(at: i)?.string { text += s + "\n" }
    }
    if text.trimmingCharacters(in: .whitespacesAndNewlines).count >= 40 { return text }
    // 文字が取れない → 画像にして読む
    var out = ""
    for i in 0..<min(n, 4) {
      guard let page = doc.page(at: i) else { continue }
      let box = page.bounds(for: .mediaBox)
      let scale = min(2.5, 2400 / max(box.width, box.height))
      let size = CGSize(width: box.width * scale, height: box.height * scale)
      let img = UIGraphicsImageRenderer(size: size).image { ctx in
        UIColor.white.set()
        ctx.fill(CGRect(origin: .zero, size: size))
        ctx.cgContext.translateBy(x: 0, y: size.height)
        ctx.cgContext.scaleBy(x: scale, y: -scale)
        page.draw(with: .mediaBox, to: ctx.cgContext)
      }
      guard let cg = img.cgImage else { continue }
      let req = VNRecognizeTextRequest()
      req.recognitionLevel = .accurate
      req.usesLanguageCorrection = true
      if #available(iOS 16.0, *) { req.automaticallyDetectsLanguage = true }
      try? VNImageRequestHandler(cgImage: cg, options: [:]).perform([req])
      let obs = (req.results ?? []).sorted { a, b in
        let ay = 1 - a.boundingBox.maxY, by = 1 - b.boundingBox.maxY
        return abs(ay - by) > 0.01 ? ay < by : a.boundingBox.minX < b.boundingBox.minX
      }
      // 同じ高さの文字は1行にまとめる
      var lastY: CGFloat = -1
      for o in obs {
        guard let c = o.topCandidates(1).first else { continue }
        let y = 1 - o.boundingBox.maxY
        out += (lastY >= 0 && abs(y - lastY) <= 0.01) ? "  " + c.string : (out.isEmpty ? "" : "\n") + c.string
        lastY = y
      }
      out += "\n"
    }
    let all = (text + "\n" + out).trimmingCharacters(in: .whitespacesAndNewlines)
    return all.isEmpty ? nil : all
  }

  static func orientation(_ o: UIImage.Orientation) -> CGImagePropertyOrientation {
    switch o {
    case .up: return .up
    case .down: return .down
    case .left: return .left
    case .right: return .right
    case .upMirrored: return .upMirrored
    case .downMirrored: return .downMirrored
    case .leftMirrored: return .leftMirrored
    case .rightMirrored: return .rightMirrored
    @unknown default: return .up
    }
  }
}
