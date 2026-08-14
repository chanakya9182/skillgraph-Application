/**
 * Helper utility to map Neo4j nodes and property objects into clean JSON.
 */

export function mapNode<T>(node: any): T | null {
  if (!node || !node.properties) return null;
  const props = { ...node.properties };
  for (const key of Object.keys(props)) {
    if (props[key] && typeof props[key].toNumber === 'function') {
      props[key] = props[key].toNumber();
    }
  }
  return props as T;
}

export function mapNodes<T>(nodes: any[]): T[] {
  if (!Array.isArray(nodes)) return [];
  return nodes
    .map(n => mapNode<T>(n))
    .filter((item): item is T => item !== null);
}
