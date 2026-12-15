import { describe, it, expect } from 'vitest';

import { decodeXmlPropertyList } from '../../../src/domain/propertyListXml.js';

// Minimal DOM-shaped nodes: decodeXmlPropertyList only reads documentElement,
// nodeType, nodeName, nodeValue, firstChild, nextSibling and the node-type
// constants carried by each node.
type FakeNode = {
  nodeType: number;
  nodeName: string;
  nodeValue: string | null;
  firstChild: FakeNode | null;
  nextSibling: FakeNode | null;
  ELEMENT_NODE: number;
  TEXT_NODE: number;
  CDATA_SECTION_NODE: number;
  COMMENT_NODE: number;
};

const node = (
  nodeType: number,
  nodeName: string,
  nodeValue: string | null,
  children: FakeNode[] = [],
): FakeNode => {
  const self: FakeNode = {
    nodeType,
    nodeName,
    nodeValue,
    firstChild: null,
    nextSibling: null,
    ELEMENT_NODE: 1,
    TEXT_NODE: 3,
    CDATA_SECTION_NODE: 4,
    COMMENT_NODE: 8,
  };
  let previous: FakeNode | null = null;
  for (const child of children) {
    if (previous === null) self.firstChild = child;
    else previous.nextSibling = child;
    previous = child;
  }
  return self;
};

const element = (name: string, children: FakeNode[] = []): FakeNode =>
  node(1, name, null, children);
const text = (value: string): FakeNode => node(3, '#text', value);
const plistDocument = (root: FakeNode) =>
  ({ documentElement: root }) as unknown as Parameters<
    typeof decodeXmlPropertyList
  >[0];

describe('decodeXmlPropertyList dictionary keys', () => {
  it('rejects a dictionary that declares the same key twice instead of dropping an entry', () => {
    // Object.fromEntries keeps only the last value for a repeated key, so the
    // earlier entry silently disappears. A plist dictionary cannot carry two
    // entries with one key, and the decoder must not fabricate a lossy map.
    const document = plistDocument(
      element('plist', [
        element('dict', [
          element('key', [text('name')]),
          element('string', [text('first')]),
          element('key', [text('name')]),
          element('string', [text('second')]),
        ]),
      ]),
    );

    expect(() => decodeXmlPropertyList(document)).toThrow(TypeError);
    expect(() => decodeXmlPropertyList(document)).toThrow(/duplicate/iu);
  });

  it('still decodes a dictionary with distinct keys', () => {
    const document = plistDocument(
      element('plist', [
        element('dict', [
          element('key', [text('alpha')]),
          element('string', [text('one')]),
          element('key', [text('beta')]),
          element('string', [text('two')]),
        ]),
      ]),
    );

    const decoded = decodeXmlPropertyList(document);
    expect(decoded.value).toEqual({ alpha: 'one', beta: 'two' });
  });
});