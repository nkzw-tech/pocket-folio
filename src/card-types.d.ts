declare module 'virtual:card-types' {
  const index: Readonly<
    Record<string, ReadonlyArray<import('./catalog/details').Energy> | undefined>
  >;
  export default index;
}
