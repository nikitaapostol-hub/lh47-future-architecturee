import { withPayload } from '@payloadcms/next/withPayload'

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // this repo is the workspace root; keeps Turbopack from walking upwards
  turbopack: { root: import.meta.dirname },
  // PDF → картинки для жюри: нативный canvas и pdf.js подключаются как есть, со шрифтами pdf.js
  serverExternalPackages: ['@napi-rs/canvas', 'pdfjs-dist'],
  outputFileTracingIncludes: {
    '/api/jury-admin/prepare': ['./node_modules/pdfjs-dist/standard_fonts/**', './node_modules/pdfjs-dist/legacy/build/**'],
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
