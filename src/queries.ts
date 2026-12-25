import { gql } from '@apollo/client/core'

// branches
const fetchBranches = gql`
  query fetchBranches($where: BranchWhere) {
    branches(where: $where) {
      name
      tracks {
        name
        hash
      }
    }
  }
`

// home
const fetchCommitHistory = gql`
  query FetchCommitHistory($commitHash: String!, $direction: CommitHistoryDirection) {
    fetchCommitHistory(commit_hash: $commitHash, direction: $direction) {
      date
      description
      hash
      name
      previous {
        hash
      }
      next {
        hash
      }
    }
  }
`

// osview
const fetchCommitDetails = gql`
  query fetchCommitDetails($where: CommitWhere) {
    commits(where: $where) {
      hash
      name
      description
      date
    }
  }
`

const getCommitCapabilities = gql`
  query getCommitCapabilities($commitHash: String!) {
    getCommitExtractedDataLabels(commit_hash: $commitHash)
  }
`

// registry
const GET_FS_ROOT = gql`
  query GetFsRoot($where: CommitWhere) {
    commits(where: $where) {
      hash
      filesystemConnection {
        edges {
          node {
            hash
          }
        }
      }
    }
  }
`

const HAS_WINREG = gql`
  query HasWinReg($where: BlobWhere) {
    blobs(where: $where) {
      has_winreg {
        hash
      }
    }
  }
`

const TRAVERSE_PATH = gql`
  query TraversePath($parent_label: String!, $tree_hash: String!, $path: String!) {
    traversePath(parent_label: $parent_label, tree_hash: $tree_hash, path: $path)
  }
`

const LIST_ENTRIES_FOR_KEY = gql`
  query ListEntriesForKey(
    $where: WinRegKeyWhere
    $first: Int
    $keysAfter: String
    $valuesAfter: String
  ) {
    winRegKeys(where: $where) {
      child_keysConnection(first: $first, after: $keysAfter) {
        pageInfo {
          hasNextPage
          endCursor
        }
        edges {
          node {
            hash
          }
        }
        edges {
          properties {
            name
          }
        }
      }
      child_valuesConnection(first: $first, after: $valuesAfter) {
        pageInfo {
          hasNextPage
          endCursor
        }
        edges {
          node {
            hash
            type
            value
          }
          properties {
            name
          }
        }
      }
    }
  }
`

const LIST_ENTRIES_FOR_TREE = gql`
  query ListEntriesForTree(
    $where: TreeWhere
    $first: Int
    $blobsAfter: String
    $treesAfter: String
  ) {
    trees(where: $where) {
      child_blobsConnection(first: $first, after: $blobsAfter) {
        pageInfo {
          hasNextPage
          endCursor
        }
        edges {
          properties {
            name
          }
          node {
            hash
          }
        }
      }
      child_treesConnection(first: $first, after: $treesAfter) {
        pageInfo {
          hasNextPage
          endCursor
        }
        edges {
          properties {
            name
          }
          node {
            hash
          }
        }
      }
    }
  }
`

const LIST_SYMBOLS_CONNECTION = gql`
  query ListSymbolsConnection($blobHash: String!, $first: Int, $after: String) {
    blobs(where: { hash: $blobHash }) {
      has_symbolConnection(first: $first, after: $after) {
        totalCount
        edges {
          properties {
            name
          }
          node {
            address
          }
        }
        pageInfo {
          hasNextPage
          endCursor
        }
      }
    }
  }
`

const LIST_WINSTRUCT = gql`
  query FetchStructs($blobHash: String!, $first: Int, $after: String) {
    blobs(where: { hash: $blobHash }) {
      has_structConnection(first: $first, after: $after) {
        totalCount
        edges {
          properties {
            name
          }
          node {
            hash
            size
            kind
          }
        }
        pageInfo {
          hasNextPage
          endCursor
        }
      }
    }
  }
`

const FETCH_STRUCT_FIELDS = gql`
  query FetchStructFields($structHash: String!) {
    structs(where: { hash: $structHash }) {
      fieldsConnection {
        edges {
          properties {
            name
          }
          node {
            offset
            data_type
          }
        }
      }
    }
  }
`

const SEARCH_FS = gql`
  query SearchFs($input: SearchInput!) {
    search(input: $input) {
      type
      commit_name
      commit_hash
      blob_path
      blob_hash
      entity_path
      node_hash
    }
  }
`

const SEARCH_FS_STREAM = gql`
  subscription SearchFsStream($input: SearchInput!) {
    searchStream(input: $input) {
      type
      commit_name
      commit_hash
      blob_path
      blob_hash
      entity_path
      node_hash
    }
  }
`

const DIFF_NODES = gql`
  query DiffNodes(
    $parentLabel: String!
    $baseNodeHash: String!
    $diffeeNodeHash: String!
    $atPath: String!
    $maxDepth: Int
    $filter: [String!]
    $options: DiffNodesOptions
  ) {
    diffNodesAt(
      parent_label: $parentLabel
      base_node_hash: $baseNodeHash
      diffee_node_hash: $diffeeNodeHash
      at_path: $atPath
      max_depth: $maxDepth
      filter: $filter
      options: $options
    ) {
      total_count
      items {
        status
        path
        type
        old_props {
          hash
          properties
        }
        new_props {
          hash
          properties
        }
      }
    }
  }
`

const FETCH_SYMBOL_BY_NAME = gql`
  query FetchSymbolByName($blobHash: String!, $symbolName: String!) {
    blobs(where: { hash: $blobHash }) {
      has_symbolConnection(where: { edge: { name: $symbolName } }) {
        edges {
          properties {
            name
          }
          node {
            hash
            address
          }
        }
      }
    }
  }
`

const FETCH_STRUCT_BY_NAME = gql`
  query FetchStructByName($blobHash: String!, $structName: String!) {
    blobs(where: { hash: $blobHash }) {
      has_structConnection(where: { edge: { name: $structName } }) {
        edges {
          properties {
            name
          }
          node {
            hash
            size
            kind
          }
        }
      }
    }
  }
`

const GET_BLOBS_WITH_SYMBOLS = gql`
  query GetBlobsWithSymbols($commitHash: String!) {
    getBlobsWithSymbols(commit_hash: $commitHash) {
      blob_hash
      blob_path
    }
  }
`

// git log
const GIT_LOG = gql`
  query GitLog(
    $path: String!
    $context: EntityType!
    $commitRange: CommitRange!
    $options: GitLogOptions
  ) {
    gitLog(path: $path, context: $context, commit_range: $commitRange, options: $options) {
      total_count
      has_more
      entries {
        base_commit {
          hash
          name
          date
        }
        diffee_commit {
          hash
          name
          date
        }
        diff {
          path
          status
          type
          old_props {
            hash
            properties
          }
          new_props {
            hash
            properties
          }
        }
      }
    }
  }
`

const GIT_LOG_STREAM = gql`
  subscription GitLogStream(
    $path: String!
    $context: EntityType!
    $commitRange: CommitRange!
    $options: GitLogOptions
  ) {
    gitLogStream(path: $path, context: $context, commit_range: $commitRange, options: $options) {
      base_commit {
        hash
        name
        date
      }
      diffee_commit {
        hash
        name
        date
      }
      diff {
        path
        status
        type
        old_props {
          hash
          properties
        }
        new_props {
          hash
          properties
        }
      }
    }
  }
`

// Largest page the API returns. It must be sent: without it, hasNextPage is always false.
const LISTING_PAGE_SIZE = 5000

export {
  LISTING_PAGE_SIZE,
  fetchBranches,
  fetchCommitHistory,
  fetchCommitDetails,
  getCommitCapabilities,
  GET_FS_ROOT,
  HAS_WINREG,
  TRAVERSE_PATH,
  LIST_ENTRIES_FOR_KEY,
  LIST_ENTRIES_FOR_TREE,
  LIST_SYMBOLS_CONNECTION,
  LIST_WINSTRUCT,
  FETCH_STRUCT_FIELDS,
  SEARCH_FS,
  SEARCH_FS_STREAM,
  DIFF_NODES,
  FETCH_SYMBOL_BY_NAME,
  FETCH_STRUCT_BY_NAME,
  GET_BLOBS_WITH_SYMBOLS,
  GIT_LOG,
  GIT_LOG_STREAM
}
