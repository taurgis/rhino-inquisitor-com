---
schema_version: 1
artifact_type: section
source_url: https://nodejs.org/api/addons.html#hello-world
source_urls:
  - https://nodejs.org/api/addons.html#hello-world
normalized_url: https://nodejs.org/api/addons.html
cache_key: ca56edcc48f74c203ce7c5dc1d8f8a19930833b6b17da4eedfcede928adacccd
topic: 
tags:
  - node.js
  - addon
  - addons
  - objects
  - function
format_available:
  - compressed
  - detailed
tier: standard
ttl: 
fetched_at: 2026-12-14T08:47:45.947Z
validated_at: 2026-12-14T08:47:45.947Z
stale_after: 2027-01-13T08:47:45.947Z
capture_method: route_markdown
extraction_status: extracted
extraction_confidence: high
quality_notes:
  - captured from public Markdown/MDX source: https://nodejs.org/api/addons.md
  - auto-generated tags via keyword extraction
supplied_at: 
supplied_by: 
etag: W/"df898a85c237534f375cc8f3c74ae6ca"
last_modified: Wed, 09 Dec 2026 00:50:31 GMT
content_hash: 067aa81234d1b7a8eb33f9863e9e8b450eff6c7ec4c5de8d2dac3f4f04899879
token_estimate:
  compressed: 357
  detailed: 357
status: active
site_module_id: 
docs_engine: 
docs_framework: 
source_doc_url: https://nodejs.org/api/addons.md
search_provider: 
parent_cache_key: a2fc3f713418a609ac227adaa4015865dc4044aa036ba6f332580c0685322202
section_anchor: hello-world
section_heading_path: C++ addons > Hello world
---

## Summary

C++ addons > Hello world

## Compressed

## Hello world

This "Hello world" example is a simple addon, written in C++, that is the equivalent of the following JavaScript code:

```js
module.exports.hello = () => 'world';
```

First, create the file `hello.cc`:

```cpp
// hello.cc
#include <node.h>

namespace demo {

using v8::FunctionCallbackInfo;
using v8::Isolate;
using v8::Local;
using v8::NewStringType;
using v8::Object;
using v8::String;
using v8::Value;

void Method(const FunctionCallbackInfo<Value>& args) {
  Isolate* isolate = args.GetIsolate();
  args.GetReturnValue().Set(String::NewFromUtf8(
      isolate, "world", NewStringType::kNormal).ToLocalChecked());
}

void Initialize(Local<Object> exports) {
  NODE_SET_METHOD(exports, "hello", Method);
}

NODE_MODULE(NODE_GYP_MODULE_NAME, Initialize) // N.B.: no semi-colon, this is not a function

}  // namespace demo
```

On most platforms, the following `Makefile` can get us started:

<!--lint disable no-tabs remark-lint-->

```bash
NODEJS_DEV_ROOT ?= $(shell dirname "$$(command -v node)")/..
CXXFLAGS = -std=c++23 -I$(NODEJS_DEV_ROOT)/include/node -fPIC -shared -Wl,-undefined,dynamic_lookup

hello.node: hello.cc
	$(CXX) $(CXXFLAGS) -o $@ $<
```

<!--lint enable no-tabs remark-lint-->

Then running the following commands will compile and run the code:

```console
$ make
$ node -p 'require("./hello.node").hello()'
world
```

To integrate with the npm ecosystem, see the [Building][] section.

## Detailed

## Hello world

This "Hello world" example is a simple addon, written in C++, that is the
equivalent of the following JavaScript code:

```js
module.exports.hello = () => 'world';
```

First, create the file `hello.cc`:

```cpp
// hello.cc
#include <node.h>

namespace demo {

using v8::FunctionCallbackInfo;
using v8::Isolate;
using v8::Local;
using v8::NewStringType;
using v8::Object;
using v8::String;
using v8::Value;

void Method(const FunctionCallbackInfo<Value>& args) {
  Isolate* isolate = args.GetIsolate();
  args.GetReturnValue().Set(String::NewFromUtf8(
      isolate, "world", NewStringType::kNormal).ToLocalChecked());
}

void Initialize(Local<Object> exports) {
  NODE_SET_METHOD(exports, "hello", Method);
}

NODE_MODULE(NODE_GYP_MODULE_NAME, Initialize) // N.B.: no semi-colon, this is not a function

}  // namespace demo
```

On most platforms, the following `Makefile` can get us started:

<!--lint disable no-tabs remark-lint-->

```bash
NODEJS_DEV_ROOT ?= $(shell dirname "$$(command -v node)")/..
CXXFLAGS = -std=c++23 -I$(NODEJS_DEV_ROOT)/include/node -fPIC -shared -Wl,-undefined,dynamic_lookup

hello.node: hello.cc
	$(CXX) $(CXXFLAGS) -o $@ $<
```

<!--lint enable no-tabs remark-lint-->

Then running the following commands will compile and run the code:

```console
$ make
$ node -p 'require("./hello.node").hello()'
world
```

To integrate with the npm ecosystem, see the [Building][] section.

## Provenance

Section "C++ addons > Hello world" of https://nodejs.org/api/addons.html (parent a2fc3f713418a609ac227adaa4015865dc4044aa036ba6f332580c0685322202)