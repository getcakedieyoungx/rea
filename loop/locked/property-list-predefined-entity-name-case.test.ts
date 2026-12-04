import { describe, expect, it } from "vitest";

import { decodeXmlText } from "../../../src/domain/propertyListKeys.js";

describe("XML predefined entity names are case-sensitive", () => {
  it("keeps a case-mismatched predefined entity name literal", () => {
    // Fails today: the entity alternation is matched under the `i` flag, so
    // `&AMP;` decodes to `&` and the caller's literal text is mangled.
    expect(decodeXmlText("a &AMP; b")).toBe("a &AMP; b");
    expect(decodeXmlText("x &Amp; y")).toBe("x &Amp; y");
    expect(decodeXmlText("&GT;")).toBe("&GT;");
  });

  it("still expands the lowercase predefined entities and unknown names", () => {
    expect(decodeXmlText("a &amp; b &lt;c&gt; &quot;d&quot; &apos;e")).toBe(
      "a & b <c> \"d\" 'e",
    );
    expect(decodeXmlText("&nbsp;")).toBe("&nbsp;");
    expect(decodeXmlText("&#65;&#x42;")).toBe("AB");
  });
});