const { tool } = require("@langchain/core/tools");
const { z } = require("zod");
const fetch = require('node-fetch');
require('dotenv').config({ path: './env/.env.playground' });

// GitHub REST API configuration
const GITHUB_API_BASE = 'https://api.github.com';
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || process.env.GITHUB_MCP_PAT;

// Generic GitHub API request function
async function callGitHubAPI(endpoint, method = 'GET', body = null) {
  // Ensure we have auth token
  if (!GITHUB_TOKEN) {
    throw new Error('GitHub token not configured. Set GITHUB_TOKEN or GITHUB_MCP_PAT in environment');
  }

  const url = `${GITHUB_API_BASE}${endpoint}`;
  console.log(`Calling GitHub API: ${url}`);
  
  const options = {
    method,
    headers: {
      'Authorization': `Bearer ${GITHUB_TOKEN}`,
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'RMGChatbot'
    }
  };
  
  if (body) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, options);
    const data = await response.json().catch(() => null);
    
    if (!response.ok) {
      // Handle specific GitHub API error responses
      if (response.status === 401) {
        throw new Error('GitHub authentication failed. Check your token.');
      }
      if (response.status === 404) {
        throw new Error('GitHub resource not found.');
      }
      if (response.status === 403) {
        throw new Error('GitHub API rate limit exceeded or insufficient permissions.');
      }
      throw new Error(
        data?.message || 
        `GitHub API error: ${response.status} ${response.statusText}`
      );
    }

    console.log('GitHub API Response:', {
      status: response.status,
      data: data ? '(received)' : '(empty)'
    });
    return data;
  } catch (error) {
    console.error('GitHub API request failed:', error);
    throw error;
  }
}

const githubUserTool = tool(
  async () => {
    try {
      const data = await callGitHubAPI('/user');
      return JSON.stringify({
        login: data.login,
        name: data.name,
        bio: data.bio,
        public_repos: data.public_repos,
        followers: data.followers,
        following: data.following,
        location: data.location,
        company: data.company,
        blog: data.blog
      });
    } catch (error) {
      console.error('GitHub API error:', error);
      throw new Error(`Error getting GitHub user info: ${error.message}`);
    }
  },
  {
    name: "GitHubUser",
    description: "Get information about the authenticated GitHub user",
  }
);

const githubReposTool = tool(
  async () => {
    try {
      const repos = await callGitHubAPI('/user/repos?sort=updated&per_page=20');
      const repoList = repos.map(repo => ({
        name: repo.name,
        full_name: repo.full_name,
        description: repo.description,
        url: repo.html_url,
        language: repo.language,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        updated_at: repo.updated_at,
        private: repo.private
      }));
      return JSON.stringify(repoList);
    } catch (error) {
      console.error('GitHub API error:', error);
      throw new Error(`Error getting GitHub repositories: ${error.message}`);
    }
  },
  {
    name: "GitHubRepos",
    description: "Get the list of repositories owned by the authenticated GitHub user. Returns repo names, descriptions, languages, and metadata. Use this to discover what repos the user has.",
  }
);
// Get contents of a repository path (file or directory). Input: { owner, repo, path }
const githubRepoContentsTool = tool(
  async (input) => {
    console.log('GitHubRepoContents called with input:', JSON.stringify(input));
    let { owner, repo, path } = input;
    
    try {
      if (!owner) {
        const user = await callGitHubAPI('/user');
        owner = user.login;
      }
      const endpoint = `/repos/${owner}/${repo}/contents/${path || ''}`;
      console.log(`Fetching contents for: ${owner}/${repo}/${path || '(root)'}`);
      const data = await callGitHubAPI(endpoint);
      
      // If it's a file, decode the content
      if (data.type === 'file') {
        return JSON.stringify({
          type: 'file',
          name: data.name,
          path: data.path,
          size: data.size,
          content: Buffer.from(data.content, 'base64').toString('utf-8')
        });
      }
      
      // If it's a directory, return the list
      if (Array.isArray(data)) {
        const items = data.map(item => ({
          name: item.name,
          path: item.path,
          type: item.type,
          size: item.size
        }));
        console.log(`Found ${items.length} items in directory`);
        return JSON.stringify({ type: 'directory', items });
      }
      
      return JSON.stringify(data);
    } catch (error) {
      console.error('GitHub API error in RepoContents:', error.message);
      if (error.message.includes('404')) {
        throw new Error(`Repository or path not found: ${owner}/${repo}/${path || ''}. Make sure the repo name is correct and you have access to it.`);
      }
      throw new Error(`Error getting repository contents: ${error.message}`);
    }
  },
  {
    name: 'GitHubRepoContents',
    description:
      "Get the contents of a specific file or directory from a GitHub repository. Use this to explore what's inside a repo.",
    schema: z.object({
      repo: z.string().describe("The repository name (just the repo name, not owner/repo)"),
      owner: z.string().optional().describe("The repository owner (defaults to authenticated user if not provided)"),
      path: z.string().optional().describe("The file or directory path within the repo (empty for root directory)")
    })
  }
);

const githubCodeSearchTool = tool(
  async (input) => {
    const { q } = input;
    try {
      const encodedQuery = encodeURIComponent(q);
      const endpoint = `/search/code?q=${encodedQuery}&per_page=20`;
      const data = await callGitHubAPI(endpoint);
      
      const results = data.items?.map(item => ({
        name: item.name,
        path: item.path,
        repository: item.repository.full_name,
        url: item.html_url,
        score: item.score
      })) || [];
      
      return JSON.stringify({
        total_count: data.total_count,
        results
      });
    } catch (error) {
      console.error('GitHub API error:', error);
      throw new Error(`Error searching code: ${error.message}`);
    }
  },
  {
    name: 'GitHubCodeSearch',
    description: "Search code across GitHub repositories.",
    schema: z.object({
      q: z.string().describe("Search query. Example: 'repo:owner/name filename:index.html' or just keywords")
    })
  }
);

module.exports = {
  githubUserTool,
  githubReposTool,
  githubRepoContentsTool,
  githubCodeSearchTool,
};
