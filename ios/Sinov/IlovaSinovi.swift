import WebKit
import XCTest
@testable import YoshlarXori

@MainActor
final class IlovaSinovi: XCTestCase {
    private var bosh: Bosh {
        let s = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first!
        return s.windows.first!.rootViewController as! Bosh
    }

    private func js(_ k: String) async throws -> Any? { try await bosh.veb.callAsyncJavaScript(k, contentWorld: .page) }

    private func kutish(_ k: String, _ s: Double = 60) async throws {
        for _ in 0..<Int(s * 5) {
            if (try? await js("return !!(\(k))")) as? Bool == true { return }
            try await Task.sleep(nanoseconds: 200_000_000)
        }
        XCTFail("kutib boʻlmadi: \(k)")
    }

    func testBoshSahifaOchiladi() async throws {
        try await kutish("document.querySelector('#joy .ekran h1')")
        let m = try await js("return document.querySelector('#joy').innerText") as? String ?? ""
        XCTAssertTrue(m.contains("Bugungi mashq"), m)
    }

    func testBrauzerImkoniyatlari() async throws {
        try await kutish("document.querySelector('#joy .ekran')")
        let r = try await js("""
        const o={xavfsiz:isSecureContext,mik:!!navigator.mediaDevices?.getUserMedia,yozish:!!window.MediaRecorder,ovoz:!!window.AudioContext,ishchi:!!window.AudioWorkletNode,tur:YXKoprik.tur(),versiya:YXKoprik.versiya(),shrift:(await document.fonts.load('700 20px "Yoshlar Sarlavha"')).length>0};
        localStorage.setItem('sinov','1');o.xotira=localStorage.getItem('sinov')==='1';localStorage.removeItem('sinov');
        o.baza=await new Promise(ok=>{const q=indexedDB.open('sinov',1);q.onsuccess=()=>{q.result.close();indexedDB.deleteDatabase('sinov');ok(true)};q.onerror=()=>ok(false)});return JSON.stringify(o)
        """) as? String ?? ""
        print("IMKONIYAT", r)
        XCTAssertFalse(r.contains("false"), r)
        XCTAssertTrue(r.contains("\"tur\":\"ios\""), r)
    }

    func testHammaBolimlar() async throws {
        try await kutish("document.querySelector('#joy .ekran')")
        let r = try await js("""
        const x=[];addEventListener('error',e=>x.push(e.message));addEventListener('unhandledrejection',e=>x.push(String(e.reason)));
        const {MASHQLAR}=await import('yxilova://xor/ilova/js/mashqlar.js');
        for(const y of ['uy','konsert','mashq','jamoa','jamoa/qoshilish','jamoa/taklif','sozlama',...MASHQLAR.map(m=>'mashq/'+m.id)]){
          location.hash='#/'+y;await new Promise(r=>setTimeout(r,300));let m='';
          for(let i=0;i<50;i++){m=document.querySelector('#joy').innerText;if(m.trim().length>=40)break;await new Promise(r=>setTimeout(r,200));}
          if(m.trim().length<40||/ochilmadi|undefined|NaN|\\[object/.test(m))x.push(y+': '+m.slice(0,80));
          if(document.documentElement.scrollWidth>innerWidth+1)x.push(y+': yonga chiqib ketdi');
        }
        location.hash='#/uy';return JSON.stringify(x)
        """) as? String ?? "?"
        XCTAssertEqual(r, "[]")
    }

    func testTashqiSahifaIlovadaOchilmaydi() async throws {
        try await kutish("document.querySelector('#joy .ekran')")
        _ = try? await js("location.href='https://example.com/'")
        try await Task.sleep(nanoseconds: 700_000_000)
        XCTAssertEqual(bosh.veb.url?.scheme, Manba.sxema)
    }

    func testEslatmaVaqti() {
        XCTAssertEqual(Koprik.vaqt("19:30"), DateComponents(hour: 19, minute: 30))
        for x in ["", "24:00", "7:5", "19:30; x"] { XCTAssertNil(Koprik.vaqt(x), x) }
    }

    func testYolVaFayl() {
        XCTAssertEqual(Bosh.belgi("mashq/pianino"), "#/mashq/pianino")
        XCTAssertEqual(Bosh.belgi("uy'+alert(1)+'"), "")
        XCTAssertNotNil(Manba.fayl(URL(string: "yxilova://xor/ilova/")!))
        XCTAssertNil(Manba.fayl(URL(string: "yxilova://xor/yoq.js")!))
        XCTAssertTrue(UIColor(hex: "#ffffff")!.yorug)
        XCTAssertFalse(UIColor(hex: "#02262a")!.yorug)
    }
}
