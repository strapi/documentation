On the Strapi side, the `body` middleware parses incoming requests. Uploaded files arrive as multipart data, so `formidable.maxFileSize` is the option that caps them. The `formLimit` and `jsonLimit` options cover ordinary form fields and JSON payloads, not the file itself:

```js title="/config/middlewares.js"
module.exports = [
  // ...
  {
    name: 'strapi::body',
    config: {
      formLimit: '100mb', // form body
      jsonLimit: '100mb', // JSON body
      textLimit: '100mb', // text body
      formidable: {
        maxFileSize: 100 * 1024 * 1024, // uploaded file size, in bytes
      },
    },
  },
  // ...
];
```

The Upload plugin enforces a separate `sizeLimit`, which defaults to 1 GB. Set it to the same value as `formidable.maxFileSize`:

```js title="/config/plugins.js"
module.exports = {
  // ...
  upload: {
    config: {
      sizeLimit: 100 * 1024 * 1024, // in bytes, same value as formidable.maxFileSize
    },
  },
};
```

Since <VersionBadge version="5.64.0+" noTooltip />, Strapi logs a warning at startup when `sizeLimit` is higher than `formidable.maxFileSize`, unless both keep their default values (see [max file size](/cms/features/media-library#max-file-size)).
