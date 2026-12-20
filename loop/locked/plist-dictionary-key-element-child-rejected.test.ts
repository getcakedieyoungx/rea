import { describe, it, expect } from "vitest";
import { parseXmlPropertyList } from "../../../src/domain/propertyListKeys.js";

// Existing locked checks cover duplicate keys and missing values in XML plists.
// A <key> element is a scalar name: it must not silently drop element children
// embedded in its mixed content.
describe("XML plist dictionary keys reject element children", () => {
  it("rejects a key whose mixed content embeds an element", () => {
    const xml =
      '<?xml version="1.0" encoding="UTF-8"?>' +
      "<plist><dict><key>a<b/>bc</key><string>v</string></dict></plist>";
    expect(() => parseXmlPropertyList(xml)).toThrow(TypeError);
  });
});