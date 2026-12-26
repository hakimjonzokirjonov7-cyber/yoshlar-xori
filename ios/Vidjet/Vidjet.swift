import SwiftUI
import WidgetKit

struct Konsert: Decodable {
    let nomi: String
    let sana: String
    let vaqt: String?
    let joy: String?

    /// Toshkent vaqti bilan. Soati aytilmagan konsert kun oxirigacha turadi.
    var boshlanish: Date? {
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US_POSIX")
        f.timeZone = TimeZone(identifier: "Asia/Tashkent")
        f.dateFormat = "yyyy-MM-dd HH:mm"
        return f.date(from: "\(sana) \(vaqt.flatMap { $0.isEmpty ? nil : $0 } ?? "23:59")")
    }
}

struct Malumot: Decodable {
    let konsertlar: [Konsert]
    let yangilangan: String?
}

enum Olov {
    static let manzil = URL(string: "https://hakimjonzokirjonov7-cyber.github.io/yoshlar-xori/kontent/malumot.json")!
    static var ichki: Malumot? {
        Bundle.main.url(forResource: "malumot", withExtension: "json").flatMap { try? Data(contentsOf: $0) }.flatMap { try? JSONDecoder().decode(Malumot.self, from: $0) }
    }

    static func olib() async -> Malumot? {
        var q = URLRequest(url: manzil, timeoutInterval: 12)
        q.cachePolicy = .reloadRevalidatingCacheData
        if let (d, r) = try? await URLSession.shared.data(for: q), (r as? HTTPURLResponse)?.statusCode == 200,
           let m = try? JSONDecoder().decode(Malumot.self, from: d) { return m }
        return ichki
    }

    static func yaqin(_ m: Malumot?, _ hozir: Date) -> Konsert? {
        m?.konsertlar.compactMap { k in k.boshlanish.map { (k, $0) } }.filter { $0.1.addingTimeInterval(3 * 3600) > hozir }.min { $0.1 < $1.1 }?.0
    }
}

struct Kun: TimelineEntry {
    let date: Date
    let k: Konsert?

    var qoldi: String {
        guard let b = k?.boshlanish else { return "" }
        var c = Calendar(identifier: .gregorian)
        c.timeZone = TimeZone(identifier: "Asia/Tashkent")!
        let n = c.dateComponents([.day], from: c.startOfDay(for: date), to: c.startOfDay(for: b)).day ?? 0
        return n <= 0 ? "Bugun" : n == 1 ? "Ertaga" : "\(n) kun"
    }

    var sana: String {
        guard let k, let b = k.boshlanish else { return "" }
        let oy = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"]
        var c = Calendar(identifier: .gregorian)
        c.timeZone = TimeZone(identifier: "Asia/Tashkent")!
        let s = "\(c.component(.day, from: b))-\(oy[c.component(.month, from: b) - 1])"
        return k.vaqt.flatMap { $0.isEmpty ? nil : "\(s), \($0)" } ?? s
    }
}

struct Taqdim: TimelineProvider {
    func placeholder(in context: Context) -> Kun { Kun(date: .now, k: nil) }

    func getSnapshot(in context: Context, completion: @escaping (Kun) -> Void) {
        completion(Kun(date: .now, k: Olov.yaqin(Olov.ichki, .now)))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<Kun>) -> Void) {
        Task {
            let m = await Olov.olib(), hozir = Date.now
            var c = Calendar(identifier: .gregorian)
            c.timeZone = TimeZone(identifier: "Asia/Tashkent")!
            let tun = c.startOfDay(for: hozir.addingTimeInterval(86_400))
            let t = [hozir, tun].map { Kun(date: $0, k: Olov.yaqin(m, $0)) }
            completion(Timeline(entries: t, policy: .after(min(tun.addingTimeInterval(3600), hozir.addingTimeInterval(6 * 3600)))))
        }
    }
}

/// Vidjet tepasidagi atlas qirrasi: har ip har xil uzunlikda
struct Qirra: Shape {
    private let uzunlik: [CGFloat] = [0.62, 0.9, 0.55, 0.7, 1, 0.66, 0.58, 0.82, 0.5, 0.74, 0.95, 0.6]
    func path(in r: CGRect) -> Path {
        var p = Path()
        let n = max(12, Int((r.width / 7).rounded())), w = r.width / CGFloat(n)
        for i in 0..<n {
            p.addRect(CGRect(x: CGFloat(i) * w, y: 0, width: w + 0.3, height: r.height * uzunlik[(i * 5) % uzunlik.count]))
        }
        return p
    }
}

/// Toʻrt ovoz rangi: bas, tenor, alt, soprano
private let toʻrtRang: [Gradient.Stop] = {
    let r = [Color(red: 0.25, green: 0.39, blue: 1), Color(red: 0.09, green: 0.78, blue: 0.69), Color(red: 1, green: 0.7, blue: 0.1), Color(red: 0.94, green: 0.16, blue: 0.35)]
    return r.enumerated().flatMap { [Gradient.Stop(color: $0.element, location: CGFloat($0.offset) / 4), Gradient.Stop(color: $0.element, location: CGFloat($0.offset + 1) / 4)] }
}()

struct Korinish: View {
    let e: Kun
    @Environment(\.widgetFamily) private var oila

    var body: some View {
        VStack(alignment: .leading, spacing: 3) {
            Spacer(minLength: 0)
            if let k = e.k {
                Text(e.qoldi).font(.system(size: oila == .systemSmall ? 30 : 36, weight: .heavy).width(.condensed)).foregroundStyle(Color("Oltin"))
                Text(k.nomi).font(.system(size: 17, weight: .bold).width(.condensed)).lineLimit(2).minimumScaleFactor(0.8)
                Text([e.sana, oila == .systemSmall ? nil : k.joy].compactMap { $0 }.joined(separator: ", ")).font(.system(size: 13, weight: .medium)).foregroundStyle(Color("Pushti")).lineLimit(1).minimumScaleFactor(0.8)
            } else {
                Text("Bugungi mashq").font(.system(size: oila == .systemSmall ? 24 : 30, weight: .heavy).width(.condensed)).foregroundStyle(Color("Oltin"))
                Text("Nafas, ovoz qizdirish va quloq mashqi").font(.system(size: 14, weight: .medium)).foregroundStyle(Color("Pushti")).lineLimit(3)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .foregroundStyle(.white)
        .widgetURL(URL(string: e.k == nil ? "yoshlarxori://uy" : "yoshlarxori://konsert/0"))
    }
}

struct Fon: View {
    var body: some View {
        ZStack(alignment: .top) {
            Color("Qizil")
            Qirra().fill(LinearGradient(stops: toʻrtRang, startPoint: .leading, endPoint: .trailing)).frame(height: 13)
        }
    }
}

struct YaqinKonsert: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "yaqin", provider: Taqdim()) { e in
            if #available(iOS 17.0, *) {
                Korinish(e: e).containerBackground(for: .widget) { Fon() }
            } else {
                Korinish(e: e).padding(16).background(Fon())
            }
        }
        .configurationDisplayName("Yaqin konsert")
        .description("Keyingi konsertgacha necha kun qolganini koʻrsatadi.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

@main
struct Vidjetlar: WidgetBundle {
    var body: some Widget { YaqinKonsert() }
}
