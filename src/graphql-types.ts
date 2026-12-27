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

export type BlobHas_StructAggregateInput = {
  AND?: InputMaybe<Array<BlobHas_StructAggregateInput>>
  NOT?: InputMaybe<BlobHas_StructAggregateInput>
  OR?: InputMaybe<Array<BlobHas_StructAggregateInput>>
  count?: InputMaybe<Scalars['Int']['input']>
  count_GT?: InputMaybe<Scalars['Int']['input']>
  count_GTE?: InputMaybe<Scalars['Int']['input']>
  count_LT?: InputMaybe<Scalars['Int']['input']>
  count_LTE?: InputMaybe<Scalars['Int']['input']>
  edge?: InputMaybe<HasNameRelAggregationWhereInput>
  node?: InputMaybe<BlobHas_StructNodeAggregationWhereInput>
}

export type BlobHas_StructConnectionSort = {
  edge?: InputMaybe<HasNameRelSort>
  node?: InputMaybe<StructSort>
}

export type BlobHas_StructConnectionWhere = {
  AND?: InputMaybe<Array<BlobHas_StructConnectionWhere>>
  NOT?: InputMaybe<BlobHas_StructConnectionWhere>
  OR?: InputMaybe<Array<BlobHas_StructConnectionWhere>>
  edge?: InputMaybe<HasNameRelWhere>
  node?: InputMaybe<StructWhere>
}

export type BlobHas_StructNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<BlobHas_StructNodeAggregationWhereInput>>
  NOT?: InputMaybe<BlobHas_StructNodeAggregationWhereInput>
  OR?: InputMaybe<Array<BlobHas_StructNodeAggregationWhereInput>>
  hash_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  hash_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  kind_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  kind_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  kind_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  kind_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  kind_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  kind_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  kind_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  kind_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  kind_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  kind_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  kind_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  kind_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  kind_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  kind_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  kind_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  size_AVERAGE_EQUAL?: InputMaybe<Scalars['Float']['input']>
  size_AVERAGE_GT?: InputMaybe<Scalars['Float']['input']>
  size_AVERAGE_GTE?: InputMaybe<Scalars['Float']['input']>
  size_AVERAGE_LT?: InputMaybe<Scalars['Float']['input']>
  size_AVERAGE_LTE?: InputMaybe<Scalars['Float']['input']>
  size_MAX_EQUAL?: InputMaybe<Scalars['Int']['input']>
  size_MAX_GT?: InputMaybe<Scalars['Int']['input']>
  size_MAX_GTE?: InputMaybe<Scalars['Int']['input']>
  size_MAX_LT?: InputMaybe<Scalars['Int']['input']>
  size_MAX_LTE?: InputMaybe<Scalars['Int']['input']>
  size_MIN_EQUAL?: InputMaybe<Scalars['Int']['input']>
  size_MIN_GT?: InputMaybe<Scalars['Int']['input']>
  size_MIN_GTE?: InputMaybe<Scalars['Int']['input']>
  size_MIN_LT?: InputMaybe<Scalars['Int']['input']>
  size_MIN_LTE?: InputMaybe<Scalars['Int']['input']>
  size_SUM_EQUAL?: InputMaybe<Scalars['Int']['input']>
  size_SUM_GT?: InputMaybe<Scalars['Int']['input']>
  size_SUM_GTE?: InputMaybe<Scalars['Int']['input']>
  size_SUM_LT?: InputMaybe<Scalars['Int']['input']>
  size_SUM_LTE?: InputMaybe<Scalars['Int']['input']>
}

export type BlobHas_SymbolAggregateInput = {
  AND?: InputMaybe<Array<BlobHas_SymbolAggregateInput>>
  NOT?: InputMaybe<BlobHas_SymbolAggregateInput>
  OR?: InputMaybe<Array<BlobHas_SymbolAggregateInput>>
  count?: InputMaybe<Scalars['Int']['input']>
  count_GT?: InputMaybe<Scalars['Int']['input']>
  count_GTE?: InputMaybe<Scalars['Int']['input']>
  count_LT?: InputMaybe<Scalars['Int']['input']>
  count_LTE?: InputMaybe<Scalars['Int']['input']>
  edge?: InputMaybe<HasNameRelAggregationWhereInput>
  node?: InputMaybe<BlobHas_SymbolNodeAggregationWhereInput>
}

export type BlobHas_SymbolConnectionSort = {
  edge?: InputMaybe<HasNameRelSort>
  node?: InputMaybe<SymbolSort>
}

export type BlobHas_SymbolConnectionWhere = {
  AND?: InputMaybe<Array<BlobHas_SymbolConnectionWhere>>
  NOT?: InputMaybe<BlobHas_SymbolConnectionWhere>
  OR?: InputMaybe<Array<BlobHas_SymbolConnectionWhere>>
  edge?: InputMaybe<HasNameRelWhere>
  node?: InputMaybe<SymbolWhere>
}

export type BlobHas_SymbolNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<BlobHas_SymbolNodeAggregationWhereInput>>
  NOT?: InputMaybe<BlobHas_SymbolNodeAggregationWhereInput>
  OR?: InputMaybe<Array<BlobHas_SymbolNodeAggregationWhereInput>>
  address_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  address_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  address_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  address_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  address_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  address_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  address_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  address_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  address_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  address_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  address_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  address_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  address_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  address_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  address_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  hash_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  hash_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
}

export type BlobHas_WinregAggregateInput = {
  AND?: InputMaybe<Array<BlobHas_WinregAggregateInput>>
  NOT?: InputMaybe<BlobHas_WinregAggregateInput>
  OR?: InputMaybe<Array<BlobHas_WinregAggregateInput>>
  count?: InputMaybe<Scalars['Int']['input']>
  count_GT?: InputMaybe<Scalars['Int']['input']>
  count_GTE?: InputMaybe<Scalars['Int']['input']>
  count_LT?: InputMaybe<Scalars['Int']['input']>
  count_LTE?: InputMaybe<Scalars['Int']['input']>
  node?: InputMaybe<BlobHas_WinregNodeAggregationWhereInput>
}

export type BlobHas_WinregConnectionSort = {
  node?: InputMaybe<WinRegKeySort>
}

export type BlobHas_WinregConnectionWhere = {
  AND?: InputMaybe<Array<BlobHas_WinregConnectionWhere>>
  NOT?: InputMaybe<BlobHas_WinregConnectionWhere>
  OR?: InputMaybe<Array<BlobHas_WinregConnectionWhere>>
  node?: InputMaybe<WinRegKeyWhere>
}

export type BlobHas_WinregNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<BlobHas_WinregNodeAggregationWhereInput>>
  NOT?: InputMaybe<BlobHas_WinregNodeAggregationWhereInput>
  OR?: InputMaybe<Array<BlobHas_WinregNodeAggregationWhereInput>>
  hash_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  hash_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
}

export type BlobOptions = {
  limit?: InputMaybe<Scalars['Int']['input']>
  offset?: InputMaybe<Scalars['Int']['input']>
  /** Specify one or more BlobSort objects to sort Blobs by. The sorts will be applied in the order in which they are arranged in the array. */
  sort?: InputMaybe<Array<BlobSort>>
}

/** Fields to sort Blobs by. The order in which sorts are applied is not guaranteed when specifying many fields in one BlobSort object. */
export type BlobSort = {
  hash?: InputMaybe<SortDirection>
}

export type BlobWhere = {
  AND?: InputMaybe<Array<BlobWhere>>
  NOT?: InputMaybe<BlobWhere>
  OR?: InputMaybe<Array<BlobWhere>>
  has_structAggregate?: InputMaybe<BlobHas_StructAggregateInput>
  /** Return Blobs where all of the related BlobHas_structConnections match this filter */
  has_structConnection_ALL?: InputMaybe<BlobHas_StructConnectionWhere>
  /** Return Blobs where none of the related BlobHas_structConnections match this filter */
  has_structConnection_NONE?: InputMaybe<BlobHas_StructConnectionWhere>
  /** Return Blobs where one of the related BlobHas_structConnections match this filter */
  has_structConnection_SINGLE?: InputMaybe<BlobHas_StructConnectionWhere>
  /** Return Blobs where some of the related BlobHas_structConnections match this filter */
  has_structConnection_SOME?: InputMaybe<BlobHas_StructConnectionWhere>
  /** Return Blobs where all of the related Structs match this filter */
  has_struct_ALL?: InputMaybe<StructWhere>
  /** Return Blobs where none of the related Structs match this filter */
  has_struct_NONE?: InputMaybe<StructWhere>
  /** Return Blobs where one of the related Structs match this filter */
  has_struct_SINGLE?: InputMaybe<StructWhere>
  /** Return Blobs where some of the related Structs match this filter */
  has_struct_SOME?: InputMaybe<StructWhere>
  has_symbolAggregate?: InputMaybe<BlobHas_SymbolAggregateInput>
  /** Return Blobs where all of the related BlobHas_symbolConnections match this filter */
  has_symbolConnection_ALL?: InputMaybe<BlobHas_SymbolConnectionWhere>
  /** Return Blobs where none of the related BlobHas_symbolConnections match this filter */
  has_symbolConnection_NONE?: InputMaybe<BlobHas_SymbolConnectionWhere>
  /** Return Blobs where one of the related BlobHas_symbolConnections match this filter */
  has_symbolConnection_SINGLE?: InputMaybe<BlobHas_SymbolConnectionWhere>
  /** Return Blobs where some of the related BlobHas_symbolConnections match this filter */
  has_symbolConnection_SOME?: InputMaybe<BlobHas_SymbolConnectionWhere>
  /** Return Blobs where all of the related Symbols match this filter */
  has_symbol_ALL?: InputMaybe<SymbolWhere>
  /** Return Blobs where none of the related Symbols match this filter */
  has_symbol_NONE?: InputMaybe<SymbolWhere>
  /** Return Blobs where one of the related Symbols match this filter */
  has_symbol_SINGLE?: InputMaybe<SymbolWhere>
  /** Return Blobs where some of the related Symbols match this filter */
  has_symbol_SOME?: InputMaybe<SymbolWhere>
  has_winreg?: InputMaybe<WinRegKeyWhere>
  has_winregAggregate?: InputMaybe<BlobHas_WinregAggregateInput>
  has_winregConnection?: InputMaybe<BlobHas_WinregConnectionWhere>
  has_winregConnection_NOT?: InputMaybe<BlobHas_WinregConnectionWhere>
  has_winreg_NOT?: InputMaybe<WinRegKeyWhere>
  hash?: InputMaybe<Scalars['String']['input']>
  hash_CONTAINS?: InputMaybe<Scalars['String']['input']>
  hash_ENDS_WITH?: InputMaybe<Scalars['String']['input']>
  hash_IN?: InputMaybe<Array<Scalars['String']['input']>>
  hash_STARTS_WITH?: InputMaybe<Scalars['String']['input']>
}

export type BranchOptions = {
  limit?: InputMaybe<Scalars['Int']['input']>
  offset?: InputMaybe<Scalars['Int']['input']>
  /** Specify one or more BranchSort objects to sort Branches by. The sorts will be applied in the order in which they are arranged in the array. */
  sort?: InputMaybe<Array<BranchSort>>
}

/** Fields to sort Branches by. The order in which sorts are applied is not guaranteed when specifying many fields in one BranchSort object. */
export type BranchSort = {
  name?: InputMaybe<SortDirection>
}

export type BranchTracksAggregateInput = {
  AND?: InputMaybe<Array<BranchTracksAggregateInput>>
  NOT?: InputMaybe<BranchTracksAggregateInput>
  OR?: InputMaybe<Array<BranchTracksAggregateInput>>
  count?: InputMaybe<Scalars['Int']['input']>
  count_GT?: InputMaybe<Scalars['Int']['input']>
  count_GTE?: InputMaybe<Scalars['Int']['input']>
  count_LT?: InputMaybe<Scalars['Int']['input']>
  count_LTE?: InputMaybe<Scalars['Int']['input']>
  node?: InputMaybe<BranchTracksNodeAggregationWhereInput>
}

export type BranchTracksConnectionSort = {
  node?: InputMaybe<CommitSort>
}

export type BranchTracksConnectionWhere = {
  AND?: InputMaybe<Array<BranchTracksConnectionWhere>>
  NOT?: InputMaybe<BranchTracksConnectionWhere>
  OR?: InputMaybe<Array<BranchTracksConnectionWhere>>
  node?: InputMaybe<CommitWhere>
}

export type BranchTracksNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<BranchTracksNodeAggregationWhereInput>>
  NOT?: InputMaybe<BranchTracksNodeAggregationWhereInput>
  OR?: InputMaybe<Array<BranchTracksNodeAggregationWhereInput>>
  date_MAX_EQUAL?: InputMaybe<Scalars['DateTime']['input']>
  date_MAX_GT?: InputMaybe<Scalars['DateTime']['input']>
  date_MAX_GTE?: InputMaybe<Scalars['DateTime']['input']>
  date_MAX_LT?: InputMaybe<Scalars['DateTime']['input']>
  date_MAX_LTE?: InputMaybe<Scalars['DateTime']['input']>
  date_MIN_EQUAL?: InputMaybe<Scalars['DateTime']['input']>
  date_MIN_GT?: InputMaybe<Scalars['DateTime']['input']>
  date_MIN_GTE?: InputMaybe<Scalars['DateTime']['input']>
  date_MIN_LT?: InputMaybe<Scalars['DateTime']['input']>
  date_MIN_LTE?: InputMaybe<Scalars['DateTime']['input']>
  description_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  description_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  description_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  description_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  description_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  description_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  description_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  description_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  description_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  description_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  description_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  description_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  description_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  description_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  description_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  hash_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  hash_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  name_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  name_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  name_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  name_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  name_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  name_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  name_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  name_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  name_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  name_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  name_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  name_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  name_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  name_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  name_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
}

export type BranchWhere = {
  AND?: InputMaybe<Array<BranchWhere>>
  NOT?: InputMaybe<BranchWhere>
  OR?: InputMaybe<Array<BranchWhere>>
  name?: InputMaybe<Scalars['String']['input']>
  name_CONTAINS?: InputMaybe<Scalars['String']['input']>
  name_ENDS_WITH?: InputMaybe<Scalars['String']['input']>
  name_IN?: InputMaybe<Array<Scalars['String']['input']>>
  name_STARTS_WITH?: InputMaybe<Scalars['String']['input']>
  tracks?: InputMaybe<CommitWhere>
  tracksAggregate?: InputMaybe<BranchTracksAggregateInput>
  tracksConnection?: InputMaybe<BranchTracksConnectionWhere>
  tracksConnection_NOT?: InputMaybe<BranchTracksConnectionWhere>
  tracks_NOT?: InputMaybe<CommitWhere>
}

export enum ChangeStatus {
  Added = 'ADDED',
  Modified = 'MODIFIED',
  Removed = 'REMOVED',
  Unchanged = 'UNCHANGED'
}

export type CommitFilesystemAggregateInput = {
  AND?: InputMaybe<Array<CommitFilesystemAggregateInput>>
  NOT?: InputMaybe<CommitFilesystemAggregateInput>
  OR?: InputMaybe<Array<CommitFilesystemAggregateInput>>
  count?: InputMaybe<Scalars['Int']['input']>
  count_GT?: InputMaybe<Scalars['Int']['input']>
  count_GTE?: InputMaybe<Scalars['Int']['input']>
  count_LT?: InputMaybe<Scalars['Int']['input']>
  count_LTE?: InputMaybe<Scalars['Int']['input']>
  node?: InputMaybe<CommitFilesystemNodeAggregationWhereInput>
}

export type CommitFilesystemConnectionSort = {
  node?: InputMaybe<TreeSort>
}

export type CommitFilesystemConnectionWhere = {
  AND?: InputMaybe<Array<CommitFilesystemConnectionWhere>>
  NOT?: InputMaybe<CommitFilesystemConnectionWhere>
  OR?: InputMaybe<Array<CommitFilesystemConnectionWhere>>
  node?: InputMaybe<TreeWhere>
}

export type CommitFilesystemNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<CommitFilesystemNodeAggregationWhereInput>>
  NOT?: InputMaybe<CommitFilesystemNodeAggregationWhereInput>
  OR?: InputMaybe<Array<CommitFilesystemNodeAggregationWhereInput>>
  hash_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  hash_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
}

export enum CommitHistoryDirection {
  Backward = 'BACKWARD',
  Forward = 'FORWARD'
}

export type CommitNextAggregateInput = {
  AND?: InputMaybe<Array<CommitNextAggregateInput>>
  NOT?: InputMaybe<CommitNextAggregateInput>
  OR?: InputMaybe<Array<CommitNextAggregateInput>>
  count?: InputMaybe<Scalars['Int']['input']>
  count_GT?: InputMaybe<Scalars['Int']['input']>
  count_GTE?: InputMaybe<Scalars['Int']['input']>
  count_LT?: InputMaybe<Scalars['Int']['input']>
  count_LTE?: InputMaybe<Scalars['Int']['input']>
  node?: InputMaybe<CommitNextNodeAggregationWhereInput>
}

export type CommitNextConnectionSort = {
  node?: InputMaybe<CommitSort>
}

export type CommitNextConnectionWhere = {
  AND?: InputMaybe<Array<CommitNextConnectionWhere>>
  NOT?: InputMaybe<CommitNextConnectionWhere>
  OR?: InputMaybe<Array<CommitNextConnectionWhere>>
  node?: InputMaybe<CommitWhere>
}

export type CommitNextNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<CommitNextNodeAggregationWhereInput>>
  NOT?: InputMaybe<CommitNextNodeAggregationWhereInput>
  OR?: InputMaybe<Array<CommitNextNodeAggregationWhereInput>>
  date_MAX_EQUAL?: InputMaybe<Scalars['DateTime']['input']>
  date_MAX_GT?: InputMaybe<Scalars['DateTime']['input']>
  date_MAX_GTE?: InputMaybe<Scalars['DateTime']['input']>
  date_MAX_LT?: InputMaybe<Scalars['DateTime']['input']>
  date_MAX_LTE?: InputMaybe<Scalars['DateTime']['input']>
  date_MIN_EQUAL?: InputMaybe<Scalars['DateTime']['input']>
  date_MIN_GT?: InputMaybe<Scalars['DateTime']['input']>
  date_MIN_GTE?: InputMaybe<Scalars['DateTime']['input']>
  date_MIN_LT?: InputMaybe<Scalars['DateTime']['input']>
  date_MIN_LTE?: InputMaybe<Scalars['DateTime']['input']>
  description_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  description_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  description_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  description_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  description_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  description_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  description_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  description_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  description_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  description_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  description_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  description_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  description_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  description_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  description_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  hash_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  hash_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  name_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  name_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  name_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  name_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  name_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  name_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  name_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  name_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  name_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  name_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  name_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  name_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  name_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  name_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  name_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
}

export type CommitOptions = {
  limit?: InputMaybe<Scalars['Int']['input']>
  offset?: InputMaybe<Scalars['Int']['input']>
  /** Specify one or more CommitSort objects to sort Commits by. The sorts will be applied in the order in which they are arranged in the array. */
  sort?: InputMaybe<Array<CommitSort>>
}

export type CommitPreviousAggregateInput = {
  AND?: InputMaybe<Array<CommitPreviousAggregateInput>>
  NOT?: InputMaybe<CommitPreviousAggregateInput>
  OR?: InputMaybe<Array<CommitPreviousAggregateInput>>
  count?: InputMaybe<Scalars['Int']['input']>
  count_GT?: InputMaybe<Scalars['Int']['input']>
  count_GTE?: InputMaybe<Scalars['Int']['input']>
  count_LT?: InputMaybe<Scalars['Int']['input']>
  count_LTE?: InputMaybe<Scalars['Int']['input']>
  node?: InputMaybe<CommitPreviousNodeAggregationWhereInput>
}

export type CommitPreviousConnectionSort = {
  node?: InputMaybe<CommitSort>
}

export type CommitPreviousConnectionWhere = {
  AND?: InputMaybe<Array<CommitPreviousConnectionWhere>>
  NOT?: InputMaybe<CommitPreviousConnectionWhere>
  OR?: InputMaybe<Array<CommitPreviousConnectionWhere>>
  node?: InputMaybe<CommitWhere>
}

export type CommitPreviousNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<CommitPreviousNodeAggregationWhereInput>>
  NOT?: InputMaybe<CommitPreviousNodeAggregationWhereInput>
  OR?: InputMaybe<Array<CommitPreviousNodeAggregationWhereInput>>
  date_MAX_EQUAL?: InputMaybe<Scalars['DateTime']['input']>
  date_MAX_GT?: InputMaybe<Scalars['DateTime']['input']>
  date_MAX_GTE?: InputMaybe<Scalars['DateTime']['input']>
  date_MAX_LT?: InputMaybe<Scalars['DateTime']['input']>
  date_MAX_LTE?: InputMaybe<Scalars['DateTime']['input']>
  date_MIN_EQUAL?: InputMaybe<Scalars['DateTime']['input']>
  date_MIN_GT?: InputMaybe<Scalars['DateTime']['input']>
  date_MIN_GTE?: InputMaybe<Scalars['DateTime']['input']>
  date_MIN_LT?: InputMaybe<Scalars['DateTime']['input']>
  date_MIN_LTE?: InputMaybe<Scalars['DateTime']['input']>
  description_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  description_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  description_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  description_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  description_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  description_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  description_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  description_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  description_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  description_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  description_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  description_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  description_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  description_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  description_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  hash_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  hash_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  name_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  name_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  name_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  name_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  name_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  name_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  name_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  name_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  name_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  name_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  name_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  name_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  name_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  name_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  name_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
}

export type CommitRange = {
  branch?: InputMaybe<Scalars['String']['input']>
  direction?: InputMaybe<CommitHistoryDirection>
  endRef?: InputMaybe<Scalars['String']['input']>
  include_updates?: InputMaybe<Scalars['Boolean']['input']>
  startRef: Scalars['String']['input']
}

/** Fields to sort Commits by. The order in which sorts are applied is not guaranteed when specifying many fields in one CommitSort object. */
export type CommitSort = {
  date?: InputMaybe<SortDirection>
  description?: InputMaybe<SortDirection>
  hash?: InputMaybe<SortDirection>
  name?: InputMaybe<SortDirection>
}

export type CommitWhere = {
  AND?: InputMaybe<Array<CommitWhere>>
  NOT?: InputMaybe<CommitWhere>
  OR?: InputMaybe<Array<CommitWhere>>
  date?: InputMaybe<Scalars['DateTime']['input']>
  date_GT?: InputMaybe<Scalars['DateTime']['input']>
  date_GTE?: InputMaybe<Scalars['DateTime']['input']>
  date_IN?: InputMaybe<Array<Scalars['DateTime']['input']>>
  date_LT?: InputMaybe<Scalars['DateTime']['input']>
  date_LTE?: InputMaybe<Scalars['DateTime']['input']>
  description?: InputMaybe<Scalars['String']['input']>
  description_CONTAINS?: InputMaybe<Scalars['String']['input']>
  description_ENDS_WITH?: InputMaybe<Scalars['String']['input']>
  description_IN?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>
  description_STARTS_WITH?: InputMaybe<Scalars['String']['input']>
  filesystem?: InputMaybe<TreeWhere>
  filesystemAggregate?: InputMaybe<CommitFilesystemAggregateInput>
  filesystemConnection?: InputMaybe<CommitFilesystemConnectionWhere>
  filesystemConnection_NOT?: InputMaybe<CommitFilesystemConnectionWhere>
  filesystem_NOT?: InputMaybe<TreeWhere>
  hash?: InputMaybe<Scalars['String']['input']>
  hash_CONTAINS?: InputMaybe<Scalars['String']['input']>
  hash_ENDS_WITH?: InputMaybe<Scalars['String']['input']>
  hash_IN?: InputMaybe<Array<Scalars['String']['input']>>
  hash_STARTS_WITH?: InputMaybe<Scalars['String']['input']>
  name?: InputMaybe<Scalars['String']['input']>
  name_CONTAINS?: InputMaybe<Scalars['String']['input']>
  name_ENDS_WITH?: InputMaybe<Scalars['String']['input']>
  name_IN?: InputMaybe<Array<Scalars['String']['input']>>
  name_STARTS_WITH?: InputMaybe<Scalars['String']['input']>
  nextAggregate?: InputMaybe<CommitNextAggregateInput>
  /** Return Commits where all of the related CommitNextConnections match this filter */
  nextConnection_ALL?: InputMaybe<CommitNextConnectionWhere>
  /** Return Commits where none of the related CommitNextConnections match this filter */
  nextConnection_NONE?: InputMaybe<CommitNextConnectionWhere>
  /** Return Commits where one of the related CommitNextConnections match this filter */
  nextConnection_SINGLE?: InputMaybe<CommitNextConnectionWhere>
  /** Return Commits where some of the related CommitNextConnections match this filter */
  nextConnection_SOME?: InputMaybe<CommitNextConnectionWhere>
  /** Return Commits where all of the related Commits match this filter */
  next_ALL?: InputMaybe<CommitWhere>
  /** Return Commits where none of the related Commits match this filter */
  next_NONE?: InputMaybe<CommitWhere>
  /** Return Commits where one of the related Commits match this filter */
  next_SINGLE?: InputMaybe<CommitWhere>
  /** Return Commits where some of the related Commits match this filter */
  next_SOME?: InputMaybe<CommitWhere>
  previous?: InputMaybe<CommitWhere>
  previousAggregate?: InputMaybe<CommitPreviousAggregateInput>
  previousConnection?: InputMaybe<CommitPreviousConnectionWhere>
  previousConnection_NOT?: InputMaybe<CommitPreviousConnectionWhere>
  previous_NOT?: InputMaybe<CommitWhere>
}

export type DiffNodesOptions = {
  limit?: InputMaybe<Scalars['Int']['input']>
  offset?: InputMaybe<Scalars['Int']['input']>
  status_filter?: InputMaybe<Array<DiffStatus>>
}

export enum DiffStatus {
  Del = 'DEL',
  Mod = 'MOD',
  New = 'NEW',
  Unchanged = 'UNCHANGED'
}

export enum EntityType {
  Filesystem = 'FILESYSTEM',
  Registry = 'REGISTRY',
  Struct = 'STRUCT',
  Symbol = 'SYMBOL'
}

export type GitLogOptions = {
  limit?: InputMaybe<Scalars['Int']['input']>
  offset?: InputMaybe<Scalars['Int']['input']>
  order?: InputMaybe<GitLogOrder>
  status_filter?: InputMaybe<Array<DiffStatus>>
}

export enum GitLogOrder {
  Asc = 'ASC',
  Desc = 'DESC'
}

export type HasFilenameRelAggregationWhereInput = {
  AND?: InputMaybe<Array<HasFilenameRelAggregationWhereInput>>
  NOT?: InputMaybe<HasFilenameRelAggregationWhereInput>
  OR?: InputMaybe<Array<HasFilenameRelAggregationWhereInput>>
  name_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  name_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  name_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  name_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  name_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  name_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  name_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  name_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  name_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  name_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  name_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  name_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  name_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  name_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  name_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
}

export type HasFilenameRelSort = {
  name?: InputMaybe<SortDirection>
}

export type HasFilenameRelWhere = {
  AND?: InputMaybe<Array<HasFilenameRelWhere>>
  NOT?: InputMaybe<HasFilenameRelWhere>
  OR?: InputMaybe<Array<HasFilenameRelWhere>>
  name?: InputMaybe<Scalars['String']['input']>
  name_CONTAINS?: InputMaybe<Scalars['String']['input']>
  name_ENDS_WITH?: InputMaybe<Scalars['String']['input']>
  name_IN?: InputMaybe<Array<Scalars['String']['input']>>
  name_STARTS_WITH?: InputMaybe<Scalars['String']['input']>
}

export type HasNameRelAggregationWhereInput = {
  AND?: InputMaybe<Array<HasNameRelAggregationWhereInput>>
  NOT?: InputMaybe<HasNameRelAggregationWhereInput>
  OR?: InputMaybe<Array<HasNameRelAggregationWhereInput>>
  name_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  name_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  name_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  name_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  name_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  name_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  name_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  name_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  name_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  name_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  name_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  name_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  name_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  name_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  name_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
}

export type HasNameRelSort = {
  name?: InputMaybe<SortDirection>
}

export type HasNameRelWhere = {
  AND?: InputMaybe<Array<HasNameRelWhere>>
  NOT?: InputMaybe<HasNameRelWhere>
  OR?: InputMaybe<Array<HasNameRelWhere>>
  name?: InputMaybe<Scalars['String']['input']>
  name_CONTAINS?: InputMaybe<Scalars['String']['input']>
  name_ENDS_WITH?: InputMaybe<Scalars['String']['input']>
  name_IN?: InputMaybe<Array<Scalars['String']['input']>>
  name_STARTS_WITH?: InputMaybe<Scalars['String']['input']>
}

export enum HashableImplementation {
  Blob = 'Blob',
  Commit = 'Commit',
  Struct = 'Struct',
  StructField = 'StructField',
  Symbol = 'Symbol',
  Tree = 'Tree',
  WinRegKey = 'WinRegKey',
  WinRegValue = 'WinRegValue'
}

export type HashableOptions = {
  limit?: InputMaybe<Scalars['Int']['input']>
  offset?: InputMaybe<Scalars['Int']['input']>
  /** Specify one or more HashableSort objects to sort Hashables by. The sorts will be applied in the order in which they are arranged in the array. */
  sort?: InputMaybe<Array<InputMaybe<HashableSort>>>
}

/** Fields to sort Hashables by. The order in which sorts are applied is not guaranteed when specifying many fields in one HashableSort object. */
export type HashableSort = {
  hash?: InputMaybe<SortDirection>
}

export type HashableWhere = {
  AND?: InputMaybe<Array<HashableWhere>>
  NOT?: InputMaybe<HashableWhere>
  OR?: InputMaybe<Array<HashableWhere>>
  hash?: InputMaybe<Scalars['String']['input']>
  hash_CONTAINS?: InputMaybe<Scalars['String']['input']>
  hash_ENDS_WITH?: InputMaybe<Scalars['String']['input']>
  hash_IN?: InputMaybe<Array<Scalars['String']['input']>>
  hash_STARTS_WITH?: InputMaybe<Scalars['String']['input']>
  typename_IN?: InputMaybe<Array<HashableImplementation>>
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

export enum NodeType {
  Blob = 'Blob',
  Struct = 'Struct',
  StructField = 'StructField',
  Symbol = 'Symbol',
  Tree = 'Tree',
  WinRegKey = 'WinRegKey',
  WinRegValue = 'WinRegValue'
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

export type SearchInput = {
  case_sensitive?: InputMaybe<Scalars['Boolean']['input']>
  commit_range: CommitRange
  entity_types?: InputMaybe<Array<EntityType>>
  search_term: Scalars['String']['input']
}

export type SearchNamesInput = {
  caseSensitive?: Scalars['Boolean']['input']
  /** All kinds by default */
  kinds?: InputMaybe<Array<Scalars['String']['input']>>
  range: CommitRange
  term: Scalars['String']['input']
}

/** An enum for sorting in either ascending or descending order. */
export enum SortDirection {
  /** Sort by field values in ascending order. */
  Asc = 'ASC',
  /** Sort by field values in descending order. */
  Desc = 'DESC'
}

export type StructBlobAggregateInput = {
  AND?: InputMaybe<Array<StructBlobAggregateInput>>
  NOT?: InputMaybe<StructBlobAggregateInput>
  OR?: InputMaybe<Array<StructBlobAggregateInput>>
  count?: InputMaybe<Scalars['Int']['input']>
  count_GT?: InputMaybe<Scalars['Int']['input']>
  count_GTE?: InputMaybe<Scalars['Int']['input']>
  count_LT?: InputMaybe<Scalars['Int']['input']>
  count_LTE?: InputMaybe<Scalars['Int']['input']>
  edge?: InputMaybe<HasNameRelAggregationWhereInput>
  node?: InputMaybe<StructBlobNodeAggregationWhereInput>
}

export type StructBlobConnectionSort = {
  edge?: InputMaybe<HasNameRelSort>
  node?: InputMaybe<BlobSort>
}

export type StructBlobConnectionWhere = {
  AND?: InputMaybe<Array<StructBlobConnectionWhere>>
  NOT?: InputMaybe<StructBlobConnectionWhere>
  OR?: InputMaybe<Array<StructBlobConnectionWhere>>
  edge?: InputMaybe<HasNameRelWhere>
  node?: InputMaybe<BlobWhere>
}

export type StructBlobNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<StructBlobNodeAggregationWhereInput>>
  NOT?: InputMaybe<StructBlobNodeAggregationWhereInput>
  OR?: InputMaybe<Array<StructBlobNodeAggregationWhereInput>>
  hash_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  hash_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
}

export type StructFieldOptions = {
  limit?: InputMaybe<Scalars['Int']['input']>
  offset?: InputMaybe<Scalars['Int']['input']>
  /** Specify one or more StructFieldSort objects to sort StructFields by. The sorts will be applied in the order in which they are arranged in the array. */
  sort?: InputMaybe<Array<StructFieldSort>>
}

/** Fields to sort StructFields by. The order in which sorts are applied is not guaranteed when specifying many fields in one StructFieldSort object. */
export type StructFieldSort = {
  data_type?: InputMaybe<SortDirection>
  hash?: InputMaybe<SortDirection>
  offset?: InputMaybe<SortDirection>
}

export type StructFieldStructAggregateInput = {
  AND?: InputMaybe<Array<StructFieldStructAggregateInput>>
  NOT?: InputMaybe<StructFieldStructAggregateInput>
  OR?: InputMaybe<Array<StructFieldStructAggregateInput>>
  count?: InputMaybe<Scalars['Int']['input']>
  count_GT?: InputMaybe<Scalars['Int']['input']>
  count_GTE?: InputMaybe<Scalars['Int']['input']>
  count_LT?: InputMaybe<Scalars['Int']['input']>
  count_LTE?: InputMaybe<Scalars['Int']['input']>
  edge?: InputMaybe<HasNameRelAggregationWhereInput>
  node?: InputMaybe<StructFieldStructNodeAggregationWhereInput>
}

export type StructFieldStructConnectionSort = {
  edge?: InputMaybe<HasNameRelSort>
  node?: InputMaybe<StructSort>
}

export type StructFieldStructConnectionWhere = {
  AND?: InputMaybe<Array<StructFieldStructConnectionWhere>>
  NOT?: InputMaybe<StructFieldStructConnectionWhere>
  OR?: InputMaybe<Array<StructFieldStructConnectionWhere>>
  edge?: InputMaybe<HasNameRelWhere>
  node?: InputMaybe<StructWhere>
}

export type StructFieldStructNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<StructFieldStructNodeAggregationWhereInput>>
  NOT?: InputMaybe<StructFieldStructNodeAggregationWhereInput>
  OR?: InputMaybe<Array<StructFieldStructNodeAggregationWhereInput>>
  hash_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  hash_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  kind_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  kind_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  kind_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  kind_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  kind_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  kind_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  kind_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  kind_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  kind_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  kind_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  kind_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  kind_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  kind_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  kind_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  kind_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  size_AVERAGE_EQUAL?: InputMaybe<Scalars['Float']['input']>
  size_AVERAGE_GT?: InputMaybe<Scalars['Float']['input']>
  size_AVERAGE_GTE?: InputMaybe<Scalars['Float']['input']>
  size_AVERAGE_LT?: InputMaybe<Scalars['Float']['input']>
  size_AVERAGE_LTE?: InputMaybe<Scalars['Float']['input']>
  size_MAX_EQUAL?: InputMaybe<Scalars['Int']['input']>
  size_MAX_GT?: InputMaybe<Scalars['Int']['input']>
  size_MAX_GTE?: InputMaybe<Scalars['Int']['input']>
  size_MAX_LT?: InputMaybe<Scalars['Int']['input']>
  size_MAX_LTE?: InputMaybe<Scalars['Int']['input']>
  size_MIN_EQUAL?: InputMaybe<Scalars['Int']['input']>
  size_MIN_GT?: InputMaybe<Scalars['Int']['input']>
  size_MIN_GTE?: InputMaybe<Scalars['Int']['input']>
  size_MIN_LT?: InputMaybe<Scalars['Int']['input']>
  size_MIN_LTE?: InputMaybe<Scalars['Int']['input']>
  size_SUM_EQUAL?: InputMaybe<Scalars['Int']['input']>
  size_SUM_GT?: InputMaybe<Scalars['Int']['input']>
  size_SUM_GTE?: InputMaybe<Scalars['Int']['input']>
  size_SUM_LT?: InputMaybe<Scalars['Int']['input']>
  size_SUM_LTE?: InputMaybe<Scalars['Int']['input']>
}

export type StructFieldWhere = {
  AND?: InputMaybe<Array<StructFieldWhere>>
  NOT?: InputMaybe<StructFieldWhere>
  OR?: InputMaybe<Array<StructFieldWhere>>
  data_type?: InputMaybe<Scalars['JSON']['input']>
  data_type_IN?: InputMaybe<Array<Scalars['JSON']['input']>>
  hash?: InputMaybe<Scalars['String']['input']>
  hash_CONTAINS?: InputMaybe<Scalars['String']['input']>
  hash_ENDS_WITH?: InputMaybe<Scalars['String']['input']>
  hash_IN?: InputMaybe<Array<Scalars['String']['input']>>
  hash_STARTS_WITH?: InputMaybe<Scalars['String']['input']>
  offset?: InputMaybe<Scalars['Int']['input']>
  offset_GT?: InputMaybe<Scalars['Int']['input']>
  offset_GTE?: InputMaybe<Scalars['Int']['input']>
  offset_IN?: InputMaybe<Array<Scalars['Int']['input']>>
  offset_LT?: InputMaybe<Scalars['Int']['input']>
  offset_LTE?: InputMaybe<Scalars['Int']['input']>
  struct?: InputMaybe<StructWhere>
  structAggregate?: InputMaybe<StructFieldStructAggregateInput>
  structConnection?: InputMaybe<StructFieldStructConnectionWhere>
  structConnection_NOT?: InputMaybe<StructFieldStructConnectionWhere>
  struct_NOT?: InputMaybe<StructWhere>
}

export type StructFieldsAggregateInput = {
  AND?: InputMaybe<Array<StructFieldsAggregateInput>>
  NOT?: InputMaybe<StructFieldsAggregateInput>
  OR?: InputMaybe<Array<StructFieldsAggregateInput>>
  count?: InputMaybe<Scalars['Int']['input']>
  count_GT?: InputMaybe<Scalars['Int']['input']>
  count_GTE?: InputMaybe<Scalars['Int']['input']>
  count_LT?: InputMaybe<Scalars['Int']['input']>
  count_LTE?: InputMaybe<Scalars['Int']['input']>
  edge?: InputMaybe<HasNameRelAggregationWhereInput>
  node?: InputMaybe<StructFieldsNodeAggregationWhereInput>
}

export type StructFieldsConnectionSort = {
  edge?: InputMaybe<HasNameRelSort>
  node?: InputMaybe<StructFieldSort>
}

export type StructFieldsConnectionWhere = {
  AND?: InputMaybe<Array<StructFieldsConnectionWhere>>
  NOT?: InputMaybe<StructFieldsConnectionWhere>
  OR?: InputMaybe<Array<StructFieldsConnectionWhere>>
  edge?: InputMaybe<HasNameRelWhere>
  node?: InputMaybe<StructFieldWhere>
}

export type StructFieldsNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<StructFieldsNodeAggregationWhereInput>>
  NOT?: InputMaybe<StructFieldsNodeAggregationWhereInput>
  OR?: InputMaybe<Array<StructFieldsNodeAggregationWhereInput>>
  hash_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  hash_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  offset_AVERAGE_EQUAL?: InputMaybe<Scalars['Float']['input']>
  offset_AVERAGE_GT?: InputMaybe<Scalars['Float']['input']>
  offset_AVERAGE_GTE?: InputMaybe<Scalars['Float']['input']>
  offset_AVERAGE_LT?: InputMaybe<Scalars['Float']['input']>
  offset_AVERAGE_LTE?: InputMaybe<Scalars['Float']['input']>
  offset_MAX_EQUAL?: InputMaybe<Scalars['Int']['input']>
  offset_MAX_GT?: InputMaybe<Scalars['Int']['input']>
  offset_MAX_GTE?: InputMaybe<Scalars['Int']['input']>
  offset_MAX_LT?: InputMaybe<Scalars['Int']['input']>
  offset_MAX_LTE?: InputMaybe<Scalars['Int']['input']>
  offset_MIN_EQUAL?: InputMaybe<Scalars['Int']['input']>
  offset_MIN_GT?: InputMaybe<Scalars['Int']['input']>
  offset_MIN_GTE?: InputMaybe<Scalars['Int']['input']>
  offset_MIN_LT?: InputMaybe<Scalars['Int']['input']>
  offset_MIN_LTE?: InputMaybe<Scalars['Int']['input']>
  offset_SUM_EQUAL?: InputMaybe<Scalars['Int']['input']>
  offset_SUM_GT?: InputMaybe<Scalars['Int']['input']>
  offset_SUM_GTE?: InputMaybe<Scalars['Int']['input']>
  offset_SUM_LT?: InputMaybe<Scalars['Int']['input']>
  offset_SUM_LTE?: InputMaybe<Scalars['Int']['input']>
}

export type StructOptions = {
  limit?: InputMaybe<Scalars['Int']['input']>
  offset?: InputMaybe<Scalars['Int']['input']>
  /** Specify one or more StructSort objects to sort Structs by. The sorts will be applied in the order in which they are arranged in the array. */
  sort?: InputMaybe<Array<StructSort>>
}

/** Fields to sort Structs by. The order in which sorts are applied is not guaranteed when specifying many fields in one StructSort object. */
export type StructSort = {
  hash?: InputMaybe<SortDirection>
  kind?: InputMaybe<SortDirection>
  size?: InputMaybe<SortDirection>
}

export type StructWhere = {
  AND?: InputMaybe<Array<StructWhere>>
  NOT?: InputMaybe<StructWhere>
  OR?: InputMaybe<Array<StructWhere>>
  blob?: InputMaybe<BlobWhere>
  blobAggregate?: InputMaybe<StructBlobAggregateInput>
  blobConnection?: InputMaybe<StructBlobConnectionWhere>
  blobConnection_NOT?: InputMaybe<StructBlobConnectionWhere>
  blob_NOT?: InputMaybe<BlobWhere>
  fieldsAggregate?: InputMaybe<StructFieldsAggregateInput>
  /** Return Structs where all of the related StructFieldsConnections match this filter */
  fieldsConnection_ALL?: InputMaybe<StructFieldsConnectionWhere>
  /** Return Structs where none of the related StructFieldsConnections match this filter */
  fieldsConnection_NONE?: InputMaybe<StructFieldsConnectionWhere>
  /** Return Structs where one of the related StructFieldsConnections match this filter */
  fieldsConnection_SINGLE?: InputMaybe<StructFieldsConnectionWhere>
  /** Return Structs where some of the related StructFieldsConnections match this filter */
  fieldsConnection_SOME?: InputMaybe<StructFieldsConnectionWhere>
  /** Return Structs where all of the related StructFields match this filter */
  fields_ALL?: InputMaybe<StructFieldWhere>
  /** Return Structs where none of the related StructFields match this filter */
  fields_NONE?: InputMaybe<StructFieldWhere>
  /** Return Structs where one of the related StructFields match this filter */
  fields_SINGLE?: InputMaybe<StructFieldWhere>
  /** Return Structs where some of the related StructFields match this filter */
  fields_SOME?: InputMaybe<StructFieldWhere>
  hash?: InputMaybe<Scalars['String']['input']>
  hash_CONTAINS?: InputMaybe<Scalars['String']['input']>
  hash_ENDS_WITH?: InputMaybe<Scalars['String']['input']>
  hash_IN?: InputMaybe<Array<Scalars['String']['input']>>
  hash_STARTS_WITH?: InputMaybe<Scalars['String']['input']>
  kind?: InputMaybe<Scalars['String']['input']>
  kind_CONTAINS?: InputMaybe<Scalars['String']['input']>
  kind_ENDS_WITH?: InputMaybe<Scalars['String']['input']>
  kind_IN?: InputMaybe<Array<Scalars['String']['input']>>
  kind_STARTS_WITH?: InputMaybe<Scalars['String']['input']>
  size?: InputMaybe<Scalars['Int']['input']>
  size_GT?: InputMaybe<Scalars['Int']['input']>
  size_GTE?: InputMaybe<Scalars['Int']['input']>
  size_IN?: InputMaybe<Array<Scalars['Int']['input']>>
  size_LT?: InputMaybe<Scalars['Int']['input']>
  size_LTE?: InputMaybe<Scalars['Int']['input']>
}

export type SymbolBlobAggregateInput = {
  AND?: InputMaybe<Array<SymbolBlobAggregateInput>>
  NOT?: InputMaybe<SymbolBlobAggregateInput>
  OR?: InputMaybe<Array<SymbolBlobAggregateInput>>
  count?: InputMaybe<Scalars['Int']['input']>
  count_GT?: InputMaybe<Scalars['Int']['input']>
  count_GTE?: InputMaybe<Scalars['Int']['input']>
  count_LT?: InputMaybe<Scalars['Int']['input']>
  count_LTE?: InputMaybe<Scalars['Int']['input']>
  edge?: InputMaybe<HasNameRelAggregationWhereInput>
  node?: InputMaybe<SymbolBlobNodeAggregationWhereInput>
}

export type SymbolBlobConnectionSort = {
  edge?: InputMaybe<HasNameRelSort>
  node?: InputMaybe<BlobSort>
}

export type SymbolBlobConnectionWhere = {
  AND?: InputMaybe<Array<SymbolBlobConnectionWhere>>
  NOT?: InputMaybe<SymbolBlobConnectionWhere>
  OR?: InputMaybe<Array<SymbolBlobConnectionWhere>>
  edge?: InputMaybe<HasNameRelWhere>
  node?: InputMaybe<BlobWhere>
}

export type SymbolBlobNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<SymbolBlobNodeAggregationWhereInput>>
  NOT?: InputMaybe<SymbolBlobNodeAggregationWhereInput>
  OR?: InputMaybe<Array<SymbolBlobNodeAggregationWhereInput>>
  hash_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  hash_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
}

export type SymbolOptions = {
  limit?: InputMaybe<Scalars['Int']['input']>
  offset?: InputMaybe<Scalars['Int']['input']>
  /** Specify one or more SymbolSort objects to sort Symbols by. The sorts will be applied in the order in which they are arranged in the array. */
  sort?: InputMaybe<Array<SymbolSort>>
}

/** Fields to sort Symbols by. The order in which sorts are applied is not guaranteed when specifying many fields in one SymbolSort object. */
export type SymbolSort = {
  address?: InputMaybe<SortDirection>
  hash?: InputMaybe<SortDirection>
}

export type SymbolWhere = {
  AND?: InputMaybe<Array<SymbolWhere>>
  NOT?: InputMaybe<SymbolWhere>
  OR?: InputMaybe<Array<SymbolWhere>>
  address?: InputMaybe<Scalars['String']['input']>
  address_CONTAINS?: InputMaybe<Scalars['String']['input']>
  address_ENDS_WITH?: InputMaybe<Scalars['String']['input']>
  address_IN?: InputMaybe<Array<Scalars['String']['input']>>
  address_STARTS_WITH?: InputMaybe<Scalars['String']['input']>
  blob?: InputMaybe<BlobWhere>
  blobAggregate?: InputMaybe<SymbolBlobAggregateInput>
  blobConnection?: InputMaybe<SymbolBlobConnectionWhere>
  blobConnection_NOT?: InputMaybe<SymbolBlobConnectionWhere>
  blob_NOT?: InputMaybe<BlobWhere>
  hash?: InputMaybe<Scalars['String']['input']>
  hash_CONTAINS?: InputMaybe<Scalars['String']['input']>
  hash_ENDS_WITH?: InputMaybe<Scalars['String']['input']>
  hash_IN?: InputMaybe<Array<Scalars['String']['input']>>
  hash_STARTS_WITH?: InputMaybe<Scalars['String']['input']>
}

export type TreeChild_BlobsAggregateInput = {
  AND?: InputMaybe<Array<TreeChild_BlobsAggregateInput>>
  NOT?: InputMaybe<TreeChild_BlobsAggregateInput>
  OR?: InputMaybe<Array<TreeChild_BlobsAggregateInput>>
  count?: InputMaybe<Scalars['Int']['input']>
  count_GT?: InputMaybe<Scalars['Int']['input']>
  count_GTE?: InputMaybe<Scalars['Int']['input']>
  count_LT?: InputMaybe<Scalars['Int']['input']>
  count_LTE?: InputMaybe<Scalars['Int']['input']>
  edge?: InputMaybe<HasFilenameRelAggregationWhereInput>
  node?: InputMaybe<TreeChild_BlobsNodeAggregationWhereInput>
}

export type TreeChild_BlobsConnectionSort = {
  edge?: InputMaybe<HasFilenameRelSort>
  node?: InputMaybe<BlobSort>
}

export type TreeChild_BlobsConnectionWhere = {
  AND?: InputMaybe<Array<TreeChild_BlobsConnectionWhere>>
  NOT?: InputMaybe<TreeChild_BlobsConnectionWhere>
  OR?: InputMaybe<Array<TreeChild_BlobsConnectionWhere>>
  edge?: InputMaybe<HasFilenameRelWhere>
  node?: InputMaybe<BlobWhere>
}

export type TreeChild_BlobsNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<TreeChild_BlobsNodeAggregationWhereInput>>
  NOT?: InputMaybe<TreeChild_BlobsNodeAggregationWhereInput>
  OR?: InputMaybe<Array<TreeChild_BlobsNodeAggregationWhereInput>>
  hash_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  hash_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
}

export type TreeChild_TreesAggregateInput = {
  AND?: InputMaybe<Array<TreeChild_TreesAggregateInput>>
  NOT?: InputMaybe<TreeChild_TreesAggregateInput>
  OR?: InputMaybe<Array<TreeChild_TreesAggregateInput>>
  count?: InputMaybe<Scalars['Int']['input']>
  count_GT?: InputMaybe<Scalars['Int']['input']>
  count_GTE?: InputMaybe<Scalars['Int']['input']>
  count_LT?: InputMaybe<Scalars['Int']['input']>
  count_LTE?: InputMaybe<Scalars['Int']['input']>
  edge?: InputMaybe<HasFilenameRelAggregationWhereInput>
  node?: InputMaybe<TreeChild_TreesNodeAggregationWhereInput>
}

export type TreeChild_TreesConnectionSort = {
  edge?: InputMaybe<HasFilenameRelSort>
  node?: InputMaybe<TreeSort>
}

export type TreeChild_TreesConnectionWhere = {
  AND?: InputMaybe<Array<TreeChild_TreesConnectionWhere>>
  NOT?: InputMaybe<TreeChild_TreesConnectionWhere>
  OR?: InputMaybe<Array<TreeChild_TreesConnectionWhere>>
  edge?: InputMaybe<HasFilenameRelWhere>
  node?: InputMaybe<TreeWhere>
}

export type TreeChild_TreesNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<TreeChild_TreesNodeAggregationWhereInput>>
  NOT?: InputMaybe<TreeChild_TreesNodeAggregationWhereInput>
  OR?: InputMaybe<Array<TreeChild_TreesNodeAggregationWhereInput>>
  hash_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  hash_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
}

export type TreeOptions = {
  limit?: InputMaybe<Scalars['Int']['input']>
  offset?: InputMaybe<Scalars['Int']['input']>
  /** Specify one or more TreeSort objects to sort Trees by. The sorts will be applied in the order in which they are arranged in the array. */
  sort?: InputMaybe<Array<TreeSort>>
}

/** Fields to sort Trees by. The order in which sorts are applied is not guaranteed when specifying many fields in one TreeSort object. */
export type TreeSort = {
  hash?: InputMaybe<SortDirection>
}

export type TreeWhere = {
  AND?: InputMaybe<Array<TreeWhere>>
  NOT?: InputMaybe<TreeWhere>
  OR?: InputMaybe<Array<TreeWhere>>
  child_blobsAggregate?: InputMaybe<TreeChild_BlobsAggregateInput>
  /** Return Trees where all of the related TreeChild_blobsConnections match this filter */
  child_blobsConnection_ALL?: InputMaybe<TreeChild_BlobsConnectionWhere>
  /** Return Trees where none of the related TreeChild_blobsConnections match this filter */
  child_blobsConnection_NONE?: InputMaybe<TreeChild_BlobsConnectionWhere>
  /** Return Trees where one of the related TreeChild_blobsConnections match this filter */
  child_blobsConnection_SINGLE?: InputMaybe<TreeChild_BlobsConnectionWhere>
  /** Return Trees where some of the related TreeChild_blobsConnections match this filter */
  child_blobsConnection_SOME?: InputMaybe<TreeChild_BlobsConnectionWhere>
  /** Return Trees where all of the related Blobs match this filter */
  child_blobs_ALL?: InputMaybe<BlobWhere>
  /** Return Trees where none of the related Blobs match this filter */
  child_blobs_NONE?: InputMaybe<BlobWhere>
  /** Return Trees where one of the related Blobs match this filter */
  child_blobs_SINGLE?: InputMaybe<BlobWhere>
  /** Return Trees where some of the related Blobs match this filter */
  child_blobs_SOME?: InputMaybe<BlobWhere>
  child_treesAggregate?: InputMaybe<TreeChild_TreesAggregateInput>
  /** Return Trees where all of the related TreeChild_treesConnections match this filter */
  child_treesConnection_ALL?: InputMaybe<TreeChild_TreesConnectionWhere>
  /** Return Trees where none of the related TreeChild_treesConnections match this filter */
  child_treesConnection_NONE?: InputMaybe<TreeChild_TreesConnectionWhere>
  /** Return Trees where one of the related TreeChild_treesConnections match this filter */
  child_treesConnection_SINGLE?: InputMaybe<TreeChild_TreesConnectionWhere>
  /** Return Trees where some of the related TreeChild_treesConnections match this filter */
  child_treesConnection_SOME?: InputMaybe<TreeChild_TreesConnectionWhere>
  /** Return Trees where all of the related Trees match this filter */
  child_trees_ALL?: InputMaybe<TreeWhere>
  /** Return Trees where none of the related Trees match this filter */
  child_trees_NONE?: InputMaybe<TreeWhere>
  /** Return Trees where one of the related Trees match this filter */
  child_trees_SINGLE?: InputMaybe<TreeWhere>
  /** Return Trees where some of the related Trees match this filter */
  child_trees_SOME?: InputMaybe<TreeWhere>
  hash?: InputMaybe<Scalars['String']['input']>
  hash_CONTAINS?: InputMaybe<Scalars['String']['input']>
  hash_ENDS_WITH?: InputMaybe<Scalars['String']['input']>
  hash_IN?: InputMaybe<Array<Scalars['String']['input']>>
  hash_STARTS_WITH?: InputMaybe<Scalars['String']['input']>
}

export type WinRegKeyChild_KeysAggregateInput = {
  AND?: InputMaybe<Array<WinRegKeyChild_KeysAggregateInput>>
  NOT?: InputMaybe<WinRegKeyChild_KeysAggregateInput>
  OR?: InputMaybe<Array<WinRegKeyChild_KeysAggregateInput>>
  count?: InputMaybe<Scalars['Int']['input']>
  count_GT?: InputMaybe<Scalars['Int']['input']>
  count_GTE?: InputMaybe<Scalars['Int']['input']>
  count_LT?: InputMaybe<Scalars['Int']['input']>
  count_LTE?: InputMaybe<Scalars['Int']['input']>
  edge?: InputMaybe<HasFilenameRelAggregationWhereInput>
  node?: InputMaybe<WinRegKeyChild_KeysNodeAggregationWhereInput>
}

export type WinRegKeyChild_KeysConnectionSort = {
  edge?: InputMaybe<HasFilenameRelSort>
  node?: InputMaybe<WinRegKeySort>
}

export type WinRegKeyChild_KeysConnectionWhere = {
  AND?: InputMaybe<Array<WinRegKeyChild_KeysConnectionWhere>>
  NOT?: InputMaybe<WinRegKeyChild_KeysConnectionWhere>
  OR?: InputMaybe<Array<WinRegKeyChild_KeysConnectionWhere>>
  edge?: InputMaybe<HasFilenameRelWhere>
  node?: InputMaybe<WinRegKeyWhere>
}

export type WinRegKeyChild_KeysNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<WinRegKeyChild_KeysNodeAggregationWhereInput>>
  NOT?: InputMaybe<WinRegKeyChild_KeysNodeAggregationWhereInput>
  OR?: InputMaybe<Array<WinRegKeyChild_KeysNodeAggregationWhereInput>>
  hash_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  hash_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
}

export type WinRegKeyChild_ValuesAggregateInput = {
  AND?: InputMaybe<Array<WinRegKeyChild_ValuesAggregateInput>>
  NOT?: InputMaybe<WinRegKeyChild_ValuesAggregateInput>
  OR?: InputMaybe<Array<WinRegKeyChild_ValuesAggregateInput>>
  count?: InputMaybe<Scalars['Int']['input']>
  count_GT?: InputMaybe<Scalars['Int']['input']>
  count_GTE?: InputMaybe<Scalars['Int']['input']>
  count_LT?: InputMaybe<Scalars['Int']['input']>
  count_LTE?: InputMaybe<Scalars['Int']['input']>
  edge?: InputMaybe<HasFilenameRelAggregationWhereInput>
  node?: InputMaybe<WinRegKeyChild_ValuesNodeAggregationWhereInput>
}

export type WinRegKeyChild_ValuesConnectionSort = {
  edge?: InputMaybe<HasFilenameRelSort>
  node?: InputMaybe<WinRegValueSort>
}

export type WinRegKeyChild_ValuesConnectionWhere = {
  AND?: InputMaybe<Array<WinRegKeyChild_ValuesConnectionWhere>>
  NOT?: InputMaybe<WinRegKeyChild_ValuesConnectionWhere>
  OR?: InputMaybe<Array<WinRegKeyChild_ValuesConnectionWhere>>
  edge?: InputMaybe<HasFilenameRelWhere>
  node?: InputMaybe<WinRegValueWhere>
}

export type WinRegKeyChild_ValuesNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<WinRegKeyChild_ValuesNodeAggregationWhereInput>>
  NOT?: InputMaybe<WinRegKeyChild_ValuesNodeAggregationWhereInput>
  OR?: InputMaybe<Array<WinRegKeyChild_ValuesNodeAggregationWhereInput>>
  hash_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  hash_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  hash_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  hash_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  type_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  type_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  type_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  type_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  type_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  type_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  type_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  type_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  type_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  type_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  type_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  type_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  type_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  type_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  type_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  value_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars['Float']['input']>
  value_AVERAGE_LENGTH_GT?: InputMaybe<Scalars['Float']['input']>
  value_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars['Float']['input']>
  value_AVERAGE_LENGTH_LT?: InputMaybe<Scalars['Float']['input']>
  value_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars['Float']['input']>
  value_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  value_LONGEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  value_LONGEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  value_LONGEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  value_LONGEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
  value_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars['Int']['input']>
  value_SHORTEST_LENGTH_GT?: InputMaybe<Scalars['Int']['input']>
  value_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars['Int']['input']>
  value_SHORTEST_LENGTH_LT?: InputMaybe<Scalars['Int']['input']>
  value_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars['Int']['input']>
}

export type WinRegKeyOptions = {
  limit?: InputMaybe<Scalars['Int']['input']>
  offset?: InputMaybe<Scalars['Int']['input']>
  /** Specify one or more WinRegKeySort objects to sort WinRegKeys by. The sorts will be applied in the order in which they are arranged in the array. */
  sort?: InputMaybe<Array<WinRegKeySort>>
}

/** Fields to sort WinRegKeys by. The order in which sorts are applied is not guaranteed when specifying many fields in one WinRegKeySort object. */
export type WinRegKeySort = {
  hash?: InputMaybe<SortDirection>
}

export type WinRegKeyWhere = {
  AND?: InputMaybe<Array<WinRegKeyWhere>>
  NOT?: InputMaybe<WinRegKeyWhere>
  OR?: InputMaybe<Array<WinRegKeyWhere>>
  child_keysAggregate?: InputMaybe<WinRegKeyChild_KeysAggregateInput>
  /** Return WinRegKeys where all of the related WinRegKeyChild_keysConnections match this filter */
  child_keysConnection_ALL?: InputMaybe<WinRegKeyChild_KeysConnectionWhere>
  /** Return WinRegKeys where none of the related WinRegKeyChild_keysConnections match this filter */
  child_keysConnection_NONE?: InputMaybe<WinRegKeyChild_KeysConnectionWhere>
  /** Return WinRegKeys where one of the related WinRegKeyChild_keysConnections match this filter */
  child_keysConnection_SINGLE?: InputMaybe<WinRegKeyChild_KeysConnectionWhere>
  /** Return WinRegKeys where some of the related WinRegKeyChild_keysConnections match this filter */
  child_keysConnection_SOME?: InputMaybe<WinRegKeyChild_KeysConnectionWhere>
  /** Return WinRegKeys where all of the related WinRegKeys match this filter */
  child_keys_ALL?: InputMaybe<WinRegKeyWhere>
  /** Return WinRegKeys where none of the related WinRegKeys match this filter */
  child_keys_NONE?: InputMaybe<WinRegKeyWhere>
  /** Return WinRegKeys where one of the related WinRegKeys match this filter */
  child_keys_SINGLE?: InputMaybe<WinRegKeyWhere>
  /** Return WinRegKeys where some of the related WinRegKeys match this filter */
  child_keys_SOME?: InputMaybe<WinRegKeyWhere>
  child_valuesAggregate?: InputMaybe<WinRegKeyChild_ValuesAggregateInput>
  /** Return WinRegKeys where all of the related WinRegKeyChild_valuesConnections match this filter */
  child_valuesConnection_ALL?: InputMaybe<WinRegKeyChild_ValuesConnectionWhere>
  /** Return WinRegKeys where none of the related WinRegKeyChild_valuesConnections match this filter */
  child_valuesConnection_NONE?: InputMaybe<WinRegKeyChild_ValuesConnectionWhere>
  /** Return WinRegKeys where one of the related WinRegKeyChild_valuesConnections match this filter */
  child_valuesConnection_SINGLE?: InputMaybe<WinRegKeyChild_ValuesConnectionWhere>
  /** Return WinRegKeys where some of the related WinRegKeyChild_valuesConnections match this filter */
  child_valuesConnection_SOME?: InputMaybe<WinRegKeyChild_ValuesConnectionWhere>
  /** Return WinRegKeys where all of the related WinRegValues match this filter */
  child_values_ALL?: InputMaybe<WinRegValueWhere>
  /** Return WinRegKeys where none of the related WinRegValues match this filter */
  child_values_NONE?: InputMaybe<WinRegValueWhere>
  /** Return WinRegKeys where one of the related WinRegValues match this filter */
  child_values_SINGLE?: InputMaybe<WinRegValueWhere>
  /** Return WinRegKeys where some of the related WinRegValues match this filter */
  child_values_SOME?: InputMaybe<WinRegValueWhere>
  hash?: InputMaybe<Scalars['String']['input']>
  hash_CONTAINS?: InputMaybe<Scalars['String']['input']>
  hash_ENDS_WITH?: InputMaybe<Scalars['String']['input']>
  hash_IN?: InputMaybe<Array<Scalars['String']['input']>>
  hash_STARTS_WITH?: InputMaybe<Scalars['String']['input']>
}

export type WinRegValueOptions = {
  limit?: InputMaybe<Scalars['Int']['input']>
  offset?: InputMaybe<Scalars['Int']['input']>
  /** Specify one or more WinRegValueSort objects to sort WinRegValues by. The sorts will be applied in the order in which they are arranged in the array. */
  sort?: InputMaybe<Array<WinRegValueSort>>
}

/** Fields to sort WinRegValues by. The order in which sorts are applied is not guaranteed when specifying many fields in one WinRegValueSort object. */
export type WinRegValueSort = {
  hash?: InputMaybe<SortDirection>
  type?: InputMaybe<SortDirection>
  value?: InputMaybe<SortDirection>
}

export type WinRegValueWhere = {
  AND?: InputMaybe<Array<WinRegValueWhere>>
  NOT?: InputMaybe<WinRegValueWhere>
  OR?: InputMaybe<Array<WinRegValueWhere>>
  hash?: InputMaybe<Scalars['String']['input']>
  hash_CONTAINS?: InputMaybe<Scalars['String']['input']>
  hash_ENDS_WITH?: InputMaybe<Scalars['String']['input']>
  hash_IN?: InputMaybe<Array<Scalars['String']['input']>>
  hash_STARTS_WITH?: InputMaybe<Scalars['String']['input']>
  type?: InputMaybe<Scalars['String']['input']>
  type_CONTAINS?: InputMaybe<Scalars['String']['input']>
  type_ENDS_WITH?: InputMaybe<Scalars['String']['input']>
  type_IN?: InputMaybe<Array<Scalars['String']['input']>>
  type_STARTS_WITH?: InputMaybe<Scalars['String']['input']>
  value?: InputMaybe<Scalars['String']['input']>
  value_CONTAINS?: InputMaybe<Scalars['String']['input']>
  value_ENDS_WITH?: InputMaybe<Scalars['String']['input']>
  value_IN?: InputMaybe<Array<Scalars['String']['input']>>
  value_STARTS_WITH?: InputMaybe<Scalars['String']['input']>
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
  first: Scalars['Int']['input']
  after?: InputMaybe<Scalars['String']['input']>
  withTotal: Scalars['Boolean']['input']
  withNames: Scalars['Boolean']['input']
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
      path: string
      names?: Array<string>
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

export type HistoryQueryVariables = Exact<{
  selector: Scalars['String']['input']
  kind?: InputMaybe<Scalars['String']['input']>
  range: CommitRange
  first: Scalars['Int']['input']
  after?: InputMaybe<Scalars['String']['input']>
}>

export type HistoryQuery = {
  __typename?: 'Query'
  history: {
    __typename?: 'HistoryPage'
    next?: string | null
    items: Array<{
      __typename?: 'HistoryEntry'
      status: ChangeStatus
      commit: { __typename?: 'CommitInfo'; hash: string; name: string }
      previousCommit?: { __typename?: 'CommitInfo'; hash: string; name: string } | null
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
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'withNames' } },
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
                      { kind: 'Field', name: { kind: 'Name', value: 'path' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'names' },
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
                                  name: { kind: 'Name', value: 'withNames' }
                                }
                              }
                            ]
                          }
                        ]
                      },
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
export const HistoryDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'History' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'selector' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'kind' } },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'range' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'CommitRange' } }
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
            name: { kind: 'Name', value: 'history' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'selector' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'selector' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'kind' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'kind' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'range' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'range' } }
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
                      { kind: 'Field', name: { kind: 'Name', value: 'status' } },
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
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'previousCommit' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            { kind: 'Field', name: { kind: 'Name', value: 'hash' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'name' } }
                          ]
                        }
                      },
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
} as unknown as DocumentNode<HistoryQuery, HistoryQueryVariables>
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
