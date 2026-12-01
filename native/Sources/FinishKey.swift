// F483: the key to the sealed Free Apple ID record (web/free-id.json), left in the app's Documents by the setup command
// (tools/setup, from the code's one lookup) so the first launch opens the record itself and the Finish Setup trip to
// Safari goes away. The page asks for it with signing.finishKey and, once the record is taken, tells us to forget it.
//   signing.finishKey {}                   -> { key: "<43 base64url characters>" | null }
//   signing.finishKey { forget: true }     -> { key: null }, the file deleted
// A file that holds no key is deleted at once. A well-formed key stays until the page forgets it (the record is taken);
// it is only worth anything beside this copy's sealed record.
// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

enum FinishKey {
    static let fileName = "finish-key.txt"

    static func valid(_ s: String) -> Bool {
        s.utf8.count == 43 && s.utf8.allSatisfy { ($0 >= 48 && $0 <= 57) || ($0 >= 65 && $0 <= 90) || ($0 >= 97 && $0 <= 122) || $0 == 45 || $0 == 95 }
    }

    static func file(in dir: URL? = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first) -> URL? {
        dir?.appendingPathComponent(fileName)
    }

    /// The key the setup command left, else nil. A file with anything else in it is removed.
    static func read(in dir: URL? = nil) -> String? {
        guard AppMode.current != .jailbreak, let f = dir.map({ $0.appendingPathComponent(fileName) }) ?? file(),
              let data = try? Data(contentsOf: f) else { return nil }
        let key = String(decoding: data, as: UTF8.self).trimmingCharacters(in: .whitespacesAndNewlines)
        if valid(key) { return key }
        try? FileManager.default.removeItem(at: f)
        return nil
    }

    static func forget(in dir: URL? = nil) {
        guard let f = dir.map({ $0.appendingPathComponent(fileName) }) ?? file() else { return }
        try? FileManager.default.removeItem(at: f)
    }

    static func register(_ b: Bridge) {
        b.on("signing.finishKey") { c in
            SignBridge.run(c) {
                if c.params["forget"] as? Bool == true { forget(); return ["key": NSNull()] }
                if let key = read() { return ["key": key] }
                return ["key": NSNull()]
            }
        }
    }
}
