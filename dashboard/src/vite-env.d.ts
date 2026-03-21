/// <reference types="vite/client" />

declare module '@data/*.json' {
  const value: unknown
  export default value
}
