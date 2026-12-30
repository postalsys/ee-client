# Changelog

## [2.2.1](https://github.com/postalsys/ee-client/compare/v2.2.0...v2.2.1) (2026-12-30)


### Bug Fixes

* hold fixed positioned message content inside the message body ([40cf039](https://github.com/postalsys/ee-client/commit/40cf039dd36d2885ddb62371720ef1e17da2e7ff))

## [2.2.0](https://github.com/postalsys/ee-client/compare/v2.1.1...v2.2.0) (2026-12-29)


### Features

* list messages in their short form with compactList, and show previews ([e9939a8](https://github.com/postalsys/ee-client/commit/e9939a8787313ce1c0dca95fc179e5d480b25b70))
* list messages in their short form with compactList, and show previews ([f99eb95](https://github.com/postalsys/ee-client/commit/f99eb95fc4bd4fca93ded2c5508e32833255fc20))

## [2.1.1](https://github.com/postalsys/ee-client/compare/v2.1.0...v2.1.1) (2026-12-28)


### Bug Fixes

* add loadMessageBodyView to the ErrorContext action type ([2632b4d](https://github.com/postalsys/ee-client/commit/2632b4db0ca85dccdc483decae2c98066c4a7a0d))

## [2.1.0](https://github.com/postalsys/ee-client/compare/v2.0.1...v2.1.0) (2026-12-17)


### Features

* switch the message viewer between the original, the new content and the Markdown ([5f707ec](https://github.com/postalsys/ee-client/commit/5f707ec1b3821a301beeec752ca8120e93cc54c2))

## [2.0.1](https://github.com/postalsys/ee-client/compare/v2.0.0...v2.0.1) (2026-11-20)


### Bug Fixes

* keep an unsaved message open when the save question is dismissed ([8bda596](https://github.com/postalsys/ee-client/commit/8bda59694f035d2349d68c246cce279675d511c5))
* open the first view before asking for the folder unread counts ([da6cf8d](https://github.com/postalsys/ee-client/commit/da6cf8d0be32f83532da9fab384bcf3276f06270))

## [2.0.0](https://github.com/postalsys/ee-client/compare/v1.11.2...v2.0.0) (2026-11-20)


### ⚠ BREAKING CHANGES

* sendMessage and saveDraft take one message object instead of the to, subject, text and options arguments, compose returns a promise, and the compose modal is replaced by a docked panel with a rich text editor. See Upgrading from 1.x in the README.

### Features

* host events, a ready promise and folder counters on request ([c60ad1c](https://github.com/postalsys/ee-client/commit/c60ad1c68acfbbca5558d2cec12b7aa580ec2799))
* rich text compose in a docked panel, per-file forwarding and draft editing ([8f4f35e](https://github.com/postalsys/ee-client/commit/8f4f35e44c8da2de6d9277c48504ca047daaae55))
* unread folder counts, a paging footer and keyboard access in the message browser ([6025e47](https://github.com/postalsys/ee-client/commit/6025e47031c99073410c64c56634185e8edab19d))


### Bug Fixes

* leave the quote of a plain-text original to EmailEngine ([731489a](https://github.com/postalsys/ee-client/commit/731489a7718eee330e25018e4db0db9adbcc6ffd))
* report each failure to the host once, from the method that failed ([82e7404](https://github.com/postalsys/ee-client/commit/82e7404b179a9f65619771d599b986a6c9346a18))

## [1.11.2](https://github.com/postalsys/ee-client/compare/v1.11.1...v1.11.2) (2026-11-20)


### Bug Fixes

* parse a recipient entry in linear time ([119214f](https://github.com/postalsys/ee-client/commit/119214f14cc4613d70229aa4d34c03b94e6c073c))

## [1.11.1](https://github.com/postalsys/ee-client/compare/v1.11.0...v1.11.1) (2026-11-19)


### Bug Fixes

* polish the message browser after a UX review ([e45e8c2](https://github.com/postalsys/ee-client/commit/e45e8c243a3812b99800a11b96c4410212946a49))

## [1.11.0](https://github.com/postalsys/ee-client/compare/v1.10.0...v1.11.0) (2026-11-19)


### Features

* reply, reply all and forward from the message viewer ([ba62c5a](https://github.com/postalsys/ee-client/commit/ba62c5ab4bb7767f2fe6e5d5a0693b6c156d20da))

## [1.10.0](https://github.com/postalsys/ee-client/compare/v1.9.0...v1.10.0) (2026-10-29)


### Features

* responsive layout and icon toolbar for the webmail UI ([8ef47f9](https://github.com/postalsys/ee-client/commit/8ef47f91b2f02447d0a8472840b60d9354e7c917))

## [1.9.0](https://github.com/postalsys/ee-client/compare/v1.8.2...v1.9.0) (2026-10-29)


### Features

* offer a message's one-time passcode in a Code requested box ([22676eb](https://github.com/postalsys/ee-client/commit/22676eb8c4071d33588ba8b88a5acda65252438a))

## [1.8.2](https://github.com/postalsys/ee-client/compare/v1.8.1...v1.8.2) (2026-10-18)


### Bug Fixes

* clip the message body at the shadow host ([8cdc47c](https://github.com/postalsys/ee-client/commit/8cdc47c4ffac9a9c5f65c0b8210ea7831a2ee3d1))

## [1.8.1](https://github.com/postalsys/ee-client/compare/v1.8.0...v1.8.1) (2026-09-28)


### Bug Fixes

* render the message body in a shadow root and encode ids in API paths ([3abc94d](https://github.com/postalsys/ee-client/commit/3abc94da1264a27d01d9742e2153dff027d6b185))

## [1.8.0](https://github.com/postalsys/ee-client/compare/v1.7.1...v1.8.0) (2026-09-02)


### Features

* accept a CSP nonce for the injected stylesheet ([72bac22](https://github.com/postalsys/ee-client/commit/72bac226fc723be9f081283b8fcb53ab2e4319ad))

## [1.7.1](https://github.com/postalsys/ee-client/compare/v1.7.0...v1.7.1) (2026-09-02)


### Bug Fixes

* report failed API requests in the UI instead of loading forever ([5f65738](https://github.com/postalsys/ee-client/commit/5f65738b1df85e11a24bb0b88a0f54409f9323c1))

## [1.7.0](https://github.com/postalsys/ee-client/compare/v1.6.0...v1.7.0) (2026-07-30)


### Features

* send stored drafts and save composed mail as drafts ([f5de477](https://github.com/postalsys/ee-client/commit/f5de477ed58bab118e03f6b36d466613935d8a8d))


### Bug Fixes

* keep the compose button visible when the client starts in a hidden container ([0279ff5](https://github.com/postalsys/ee-client/commit/0279ff5a85558d99cf4c501008509ea8a32a33f9))

## [1.6.0](https://github.com/postalsys/ee-client/compare/v1.5.0...v1.6.0) (2026-07-27)


### Features

* collapse quoted thread history behind a show/hide control ([79989fd](https://github.com/postalsys/ee-client/commit/79989fd3aad630d6b02b7f7189e139e254d0db5d))

## [1.5.0](https://github.com/postalsys/ee-client/compare/v1.4.0...v1.5.0) (2026-07-16)


### Features

* allow host applications to control dark mode ([b8a2f13](https://github.com/postalsys/ee-client/commit/b8a2f13e6d0ff3511dc7700a6109d2fd8024f0e6))

## [1.4.0](https://github.com/postalsys/ee-client/compare/v1.3.3...v1.4.0) (2026-07-02)


### Features

* harden client lifecycle, folder-tree rendering, and error paths ([d196ff0](https://github.com/postalsys/ee-client/commit/d196ff02ed751d5777863b8a0819a7993609c0b3))

## [1.3.3](https://github.com/postalsys/ee-client/compare/v1.3.2...v1.3.3) (2026-07-02)


### Bug Fixes

* rewrite README with accurate EmailEngine usage, auth, and API docs ([d345939](https://github.com/postalsys/ee-client/commit/d3459397b3034f98999a71faa2a7bfa1f346f55f))

## [1.3.2](https://github.com/postalsys/ee-client/compare/v1.3.1...v1.3.2) (2026-07-01)


### Bug Fixes

* exclude generated CHANGELOG.md and lockfile from prettier check ([eb2c73b](https://github.com/postalsys/ee-client/commit/eb2c73bb573185feca8501046b72da2f8ad3f5c7))

## [1.3.1](https://github.com/postalsys/ee-client/compare/v1.3.0...v1.3.1) (2026-07-01)


### Bug Fixes

* release stored XSS escaping in message browser ([2e37b03](https://github.com/postalsys/ee-client/commit/2e37b03657cfd4d0b475fec7b8565722c009781b))
