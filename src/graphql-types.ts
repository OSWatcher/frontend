import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core'
export type Maybe<T> = T | null
export type InputMaybe<T> = Maybe<T>
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] }
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> }
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> }
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = {
  [_ in K]?: never
}
export type Incremental<T> =
  | T
  | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never }
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string }
  String: { input: string; output: string }
  Boolean: { input: boolean; output: boolean }
  Int: { input: number; output: number }
  Float: { input: number; output: number }
  DateTime: { input: any; output: any }
  JSON: { input: Record<string, unknown>; output: Record<string, unknown> }
}

export type BranchWhere = {
  name?: InputMaybe<Scalars['String']['input']>
}

export enum ChangeStatus {
  Added = 'ADDED',
  Modified = 'MODIFIED',
  Removed = 'REMOVED',
  Unchanged = 'UNCHANGED'
}

export enum CommitHistoryDirection {
  Backward = 'BACKWARD',
  Forward = 'FORWARD'
}

export type CommitRange = {
  branch?: InputMaybe<Scalars['String']['input']>
  direction?: InputMaybe<CommitHistoryDirection>
  endRef?: InputMaybe<Scalars['String']['input']>
  include_updates?: InputMaybe<Scalars['Boolean']['input']>
  startRef: Scalars['String']['input']
}

export type CommitWhere = {
  hash?: InputMaybe<Scalars['String']['input']>
}

export type MatrixRowInput = {
  /** Which node to take, when a name leads to nodes of several kinds */
  kind?: InputMaybe<Scalars['String']['input']>
  selector: Scalars['String']['input']
}

/**
 * "Every commit" leaves out the ones that tell nothing: without the container of `childrenOf`, or
 * where nothing was extracted from the file
 */
export enum MatrixSet {
  /** In every commit, the same or not */
  Common = 'COMMON',
  /** The same in every commit */
  Stable = 'STABLE',
  /** In one commit only */
  Unique = 'UNIQUE'
}

/** Either `kind` and `hash`, or `commit` and `selector` */
export type NodeRef = {
  /** Commit hash or branch name */
  commit?: InputMaybe<Scalars['String']['input']>
  hash?: InputMaybe<Scalars['String']['input']>
  /** When no name is an exact match, take the ones that differ by case */
  ignoreCase?: InputMaybe<Scalars['Boolean']['input']>
  /** With a selector: which node to take, when a name leads to nodes of several kinds */
  kind?: InputMaybe<Scalars['String']['input']>
  selector?: InputMaybe<Scalars['String']['input']>
}

export enum ResolutionState {
  Absent = 'ABSENT',
  Found = 'FOUND',
  /** The file is there, but nothing was extracted from it: whether it has the item is unknown */
  NotExtracted = 'NOT_EXTRACTED'
}

export type ResolveTarget = {
  /** Commit hash or branch name */
  commit: Scalars['String']['input']
  /** Which node to take, when a name leads to nodes of several kinds */
  kind?: InputMaybe<Scalars['String']['input']>
  selector: Scalars['String']['input']
}

export type SearchNamesInput = {
  caseSensitive?: Scalars['Boolean']['input']
  /** All kinds by default */
  kinds?: InputMaybe<Array<Scalars['String']['input']>>
  range: CommitRange
  term: Scalars['String']['input']
}

export type FetchBranchesQueryVariables = Exact<{ [key: string]: never }>

export type FetchBranchesQuery = {
  __typename?: 'Query'
  branches: Array<{
    __typename?: 'Branch'
    name: string
    tracks?: { __typename?: 'Commit'; name: string; hash: string } | null
  }>
}

export type FetchCommitHistoryQueryVariables = Exact<{
  commitHash: Scalars['String']['input']
  direction?: InputMaybe<CommitHistoryDirection>
}>

export type FetchCommitHistoryQuery = {
  __typename?: 'Query'
  fetchCommitHistory: Array<{
    __typename?: 'Commit'
    date: any
    description?: string | null
    hash: string
    name: string
    next: Array<{ __typename?: 'Commit'; hash: string }>
  }>
}

export type FetchCommitQueryVariables = Exact<{
  hash: Scalars['String']['input']
}>

export type FetchCommitQuery = {
  __typename?: 'Query'
  commits: Array<{ __typename?: 'Commit'; hash: string; name: string }>
}

export type ManifestsQueryVariables = Exact<{ [key: string]: never }>

export type ManifestsQuery = {
  __typename?: 'Query'
  manifests: Array<{
    __typename?: 'Manifest'
    name: string
    kinds: Array<{
      __typename?: 'ManifestKind'
      name: string
      props: Array<{
        __typename?: 'ManifestProp'
        name: string
        type: string
        format?: string | null
      }>
    }>
    edges: Array<{
      __typename?: 'ManifestEdge'
      from: string
      rel: string
      to: string
      entryPoint: boolean
      display?: string | null
      title?: string | null
    }>
  }>
}

export type ResourcesQueryVariables = Exact<{
  commit: Scalars['String']['input']
  first: Scalars['Int']['input']
  after?: InputMaybe<Scalars['String']['input']>
}>

export type ResourcesQuery = {
  __typename?: 'Query'
  resources: {
    __typename?: 'ResourcePage'
    next?: string | null
    items: Array<{
      __typename?: 'Resource'
      path: string
      hash: string
      rel: string
      root?: {
        __typename?: 'Child'
        name: string
        node: { __typename?: 'ResourceNode'; hasChildren: boolean }
      } | null
    }>
  }
}

export type VersionFieldsFragment = {
  __typename?: 'NodeVersion'
  kind: string
  hash: string
  props: Record<string, unknown>
}

export type ChildrenQueryVariables = Exact<{
  of: NodeRef
  rel?: InputMaybe<Scalars['String']['input']>
  nameContains?: InputMaybe<Scalars['String']['input']>
  first: Scalars['Int']['input']
  after?: InputMaybe<Scalars['String']['input']>
  withTotal: Scalars['Boolean']['input']
}>

export type ChildrenQuery = {
  __typename?: 'Query'
  children?: {
    __typename?: 'ChildPage'
    next?: string | null
    totalCount?: number
    items: Array<{
      __typename?: 'Child'
      name: string
      node: {
        __typename?: 'ResourceNode'
        kind: string
        hash: string
        props: Record<string, unknown>
        hasChildren: boolean
      }
    }>
  } | null
}

export type DiffQueryVariables = Exact<{
  base: NodeRef
  target: NodeRef
  maxDepth?: InputMaybe<Scalars['Int']['input']>
  status?: InputMaybe<Array<ChangeStatus> | ChangeStatus>
  nameContains?: InputMaybe<Scalars['String']['input']>
  first: Scalars['Int']['input']
  after?: InputMaybe<Scalars['String']['input']>
  withTotal: Scalars['Boolean']['input']
}>

export type DiffQuery = {
  __typename?: 'Query'
  diff: {
    __typename?: 'DiffPage'
    next?: string | null
    totalCount?: number
    items: Array<{
      __typename?: 'DiffEntry'
      status: ChangeStatus
      kind: string
      names: Array<string>
      before?: {
        __typename?: 'NodeVersion'
        kind: string
        hash: string
        props: Record<string, unknown>
      } | null
      after?: {
        __typename?: 'NodeVersion'
        kind: string
        hash: string
        props: Record<string, unknown>
      } | null
    }>
  }
}

export type ResolveQueryVariables = Exact<{
  targets: Array<ResolveTarget> | ResolveTarget
  ignoreCase: Scalars['Boolean']['input']
}>

export type ResolveQuery = {
  __typename?: 'Query'
  resolve: Array<{
    __typename?: 'Resolution'
    state: ResolutionState
    node?: {
      __typename?: 'ResourceNode'
      kind: string
      hash: string
      props: Record<string, unknown>
      entryPoints: Array<string>
    } | null
  }>
}

export type MatrixQueryVariables = Exact<{
  rows?: InputMaybe<Array<MatrixRowInput> | MatrixRowInput>
  childrenOf?: InputMaybe<Scalars['String']['input']>
  nameContains?: InputMaybe<Scalars['String']['input']>
  commits?: InputMaybe<Array<Scalars['String']['input']> | Scalars['String']['input']>
  range?: InputMaybe<CommitRange>
  ignoreCase: Scalars['Boolean']['input']
  set?: InputMaybe<MatrixSet>
  first: Scalars['Int']['input']
  after?: InputMaybe<Scalars['String']['input']>
  withProps: Scalars['Boolean']['input']
}>

export type MatrixQuery = {
  __typename?: 'Query'
  matrix: {
    __typename?: 'Matrix'
    containerIn?: number | null
    rowCount: number
    stableCount: number
    commonCount: number
    uniqueCount: number
    next?: string | null
    commits: Array<{ __typename?: 'CommitInfo'; hash: string; name: string; date: string }>
    rows: Array<{
      __typename?: 'MatrixRow'
      name: string
      selector: string
      distinctHashes: number
      presentIn: number
      cells: Array<{
        __typename?: 'MatrixCell'
        state: ResolutionState
        kind?: string | null
        hash?: string | null
        props?: Record<string, unknown> | null
      }>
    }>
  }
}

export type ProvenanceQueryVariables = Exact<{
  kind: Scalars['String']['input']
  hash: Scalars['String']['input']
  first: Scalars['Int']['input']
  after?: InputMaybe<Scalars['String']['input']>
}>

export type ProvenanceQuery = {
  __typename?: 'Query'
  provenance: {
    __typename?: 'ProvenancePage'
    next?: string | null
    items: Array<{
      __typename?: 'Occurrence'
      selector: string
      commit: { __typename?: 'CommitInfo'; hash: string; name: string; date: string }
    }>
  }
}

export type CommitGraphQueryVariables = Exact<{ [key: string]: never }>

export type CommitGraphQuery = {
  __typename?: 'Query'
  branches: Array<{
    __typename?: 'Branch'
    name: string
    tracks?: { __typename?: 'Commit'; hash: string } | null
  }>
  commits: Array<{
    __typename?: 'Commit'
    hash: string
    previous?: { __typename?: 'Commit'; hash: string } | null
  }>
}

export type SearchNamesSubscriptionVariables = Exact<{
  input: SearchNamesInput
}>

export type SearchNamesSubscription = {
  __typename?: 'Subscription'
  searchNamesStream: {
    __typename?: 'NameMatch'
    selector: string
    kind: string
    commit: { __typename?: 'CommitInfo'; hash: string; name: string }
  }
}

export const VersionFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'VersionFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'NodeVersion' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'hash' } },
          { kind: 'Field', name: { kind: 'Name', value: 'props' } }
        ]
      }
    }
  ]
} as unknown as DocumentNode<VersionFieldsFragment, unknown>
export const FetchBranchesDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'FetchBranches' },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'branches' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'tracks' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'hash' } }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<FetchBranchesQuery, FetchBranchesQueryVariables>
export const FetchCommitHistoryDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'FetchCommitHistory' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'commitHash' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'direction' } },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'CommitHistoryDirection' } }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fetchCommitHistory' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'commit_hash' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'commitHash' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'direction' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'direction' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'date' } },
                { kind: 'Field', name: { kind: 'Name', value: 'description' } },
                { kind: 'Field', name: { kind: 'Name', value: 'hash' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'next' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'Field', name: { kind: 'Name', value: 'hash' } }]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<FetchCommitHistoryQuery, FetchCommitHistoryQueryVariables>
export const FetchCommitDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'FetchCommit' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'hash' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'commits' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'where' },
                value: {
                  kind: 'ObjectValue',
                  fields: [
                    {
                      kind: 'ObjectField',
                      name: { kind: 'Name', value: 'hash' },
                      value: { kind: 'Variable', name: { kind: 'Name', value: 'hash' } }
                    }
                  ]
                }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'hash' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<FetchCommitQuery, FetchCommitQueryVariables>
export const ManifestsDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'Manifests' },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'manifests' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'kinds' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'props' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'type' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'format' } }
                          ]
                        }
                      }
                    ]
                  }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'edges' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'from' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'rel' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'to' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'entryPoint' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'display' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'title' } }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<ManifestsQuery, ManifestsQueryVariables>
export const ResourcesDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'Resources' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'commit' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'first' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'Int' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'after' } },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'resources' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'commit' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'commit' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'first' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'first' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'after' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'after' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'next' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'items' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'path' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'hash' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'rel' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'root' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'node' },
                              selectionSet: {
                                kind: 'SelectionSet',
                                selections: [
                                  { kind: 'Field', name: { kind: 'Name', value: 'hasChildren' } }
                                ]
                              }
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<ResourcesQuery, ResourcesQueryVariables>
export const ChildrenDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'Children' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'of' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'NodeRef' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'rel' } },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'nameContains' } },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'first' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'Int' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'after' } },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'withTotal' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'Boolean' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'children' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'of' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'of' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'rel' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'rel' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'nameContains' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'nameContains' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'first' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'first' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'after' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'after' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'next' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'totalCount' },
                  directives: [
                    {
                      kind: 'Directive',
                      name: { kind: 'Name', value: 'include' },
                      arguments: [
                        {
                          kind: 'Argument',
                          name: { kind: 'Name', value: 'if' },
                          value: { kind: 'Variable', name: { kind: 'Name', value: 'withTotal' } }
                        }
                      ]
                    }
                  ]
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'items' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'node' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'hash' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'props' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'hasChildren' } }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<ChildrenQuery, ChildrenQueryVariables>
export const DiffDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'Diff' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'base' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'NodeRef' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'target' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'NodeRef' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'maxDepth' } },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'Int' } }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'status' } },
          type: {
            kind: 'ListType',
            type: {
              kind: 'NonNullType',
              type: { kind: 'NamedType', name: { kind: 'Name', value: 'ChangeStatus' } }
            }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'nameContains' } },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'first' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'Int' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'after' } },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'withTotal' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'Boolean' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'diff' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'base' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'base' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'target' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'target' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'maxDepth' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'maxDepth' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'status' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'status' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'nameContains' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'nameContains' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'first' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'first' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'after' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'after' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'next' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'totalCount' },
                  directives: [
                    {
                      kind: 'Directive',
                      name: { kind: 'Name', value: 'include' },
                      arguments: [
                        {
                          kind: 'Argument',
                          name: { kind: 'Name', value: 'if' },
                          value: { kind: 'Variable', name: { kind: 'Name', value: 'withTotal' } }
                        }
                      ]
                    }
                  ]
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'items' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'status' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'names' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'before' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'VersionFields' }
                            }
                          ]
                        }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'after' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'VersionFields' }
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'VersionFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'NodeVersion' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'hash' } },
          { kind: 'Field', name: { kind: 'Name', value: 'props' } }
        ]
      }
    }
  ]
} as unknown as DocumentNode<DiffQuery, DiffQueryVariables>
export const ResolveDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'Resolve' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'targets' } },
          type: {
            kind: 'NonNullType',
            type: {
              kind: 'ListType',
              type: {
                kind: 'NonNullType',
                type: { kind: 'NamedType', name: { kind: 'Name', value: 'ResolveTarget' } }
              }
            }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'ignoreCase' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'Boolean' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'resolve' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'targets' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'targets' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'ignoreCase' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'ignoreCase' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'state' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'node' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'hash' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'props' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'entryPoints' } }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<ResolveQuery, ResolveQueryVariables>
export const MatrixDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'Matrix' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'rows' } },
          type: {
            kind: 'ListType',
            type: {
              kind: 'NonNullType',
              type: { kind: 'NamedType', name: { kind: 'Name', value: 'MatrixRowInput' } }
            }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'childrenOf' } },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'nameContains' } },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'commits' } },
          type: {
            kind: 'ListType',
            type: {
              kind: 'NonNullType',
              type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
            }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'range' } },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'CommitRange' } }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'ignoreCase' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'Boolean' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'set' } },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'MatrixSet' } }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'first' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'Int' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'after' } },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'withProps' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'Boolean' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'matrix' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'rows' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'rows' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'childrenOf' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'childrenOf' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'nameContains' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'nameContains' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'commits' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'commits' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'range' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'range' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'ignoreCase' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'ignoreCase' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'set' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'set' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'first' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'first' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'after' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'after' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'commits' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'hash' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'date' } }
                    ]
                  }
                },
                { kind: 'Field', name: { kind: 'Name', value: 'containerIn' } },
                { kind: 'Field', name: { kind: 'Name', value: 'rowCount' } },
                { kind: 'Field', name: { kind: 'Name', value: 'stableCount' } },
                { kind: 'Field', name: { kind: 'Name', value: 'commonCount' } },
                { kind: 'Field', name: { kind: 'Name', value: 'uniqueCount' } },
                { kind: 'Field', name: { kind: 'Name', value: 'next' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'rows' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'selector' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'distinctHashes' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'presentIn' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'cells' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            { kind: 'Field', name: { kind: 'Name', value: 'state' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'hash' } },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'props' },
                              directives: [
                                {
                                  kind: 'Directive',
                                  name: { kind: 'Name', value: 'include' },
                                  arguments: [
                                    {
                                      kind: 'Argument',
                                      name: { kind: 'Name', value: 'if' },
                                      value: {
                                        kind: 'Variable',
                                        name: { kind: 'Name', value: 'withProps' }
                                      }
                                    }
                                  ]
                                }
                              ]
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<MatrixQuery, MatrixQueryVariables>
export const ProvenanceDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'Provenance' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'kind' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'hash' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'first' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'Int' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'after' } },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'provenance' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'kind' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'kind' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'hash' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'hash' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'first' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'first' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'after' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'after' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'next' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'items' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'commit' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            { kind: 'Field', name: { kind: 'Name', value: 'hash' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'date' } }
                          ]
                        }
                      },
                      { kind: 'Field', name: { kind: 'Name', value: 'selector' } }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<ProvenanceQuery, ProvenanceQueryVariables>
export const CommitGraphDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'CommitGraph' },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'branches' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'tracks' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'Field', name: { kind: 'Name', value: 'hash' } }]
                  }
                }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'commits' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'hash' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'previous' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'Field', name: { kind: 'Name', value: 'hash' } }]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<CommitGraphQuery, CommitGraphQueryVariables>
export const SearchNamesDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'subscription',
      name: { kind: 'Name', value: 'SearchNames' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'SearchNamesInput' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'searchNamesStream' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'commit' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'hash' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'name' } }
                    ]
                  }
                },
                { kind: 'Field', name: { kind: 'Name', value: 'selector' } },
                { kind: 'Field', name: { kind: 'Name', value: 'kind' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<SearchNamesSubscription, SearchNamesSubscriptionVariables>
