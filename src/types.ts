export enum TreeNodeType {
  Blob,
  Tree
}

export function treeNodeTypeToString(type: TreeNodeType): string {
  return TreeNodeType[type]
}
