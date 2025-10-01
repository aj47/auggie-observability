# Contributing to Augment Analytics

Thank you for your interest in contributing to Augment Analytics! This document provides guidelines and instructions for contributing.

## Code of Conduct

Be respectful, inclusive, and constructive in all interactions. We're here to build something useful for the community.

## Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/yourusername/auggie-analytics.git
   cd auggie-analytics
   ```
3. **Install dependencies**:
   ```bash
   npm install
   ```
4. **Create a branch** for your changes:
   ```bash
   git checkout -b feature/your-feature-name
   ```

## Development Workflow

### Running Locally

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Run production build
npm start

# Lint code
npm run lint
```

### Project Structure

```
auggie-analytics/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── dashboard/         # Dashboard pages
│   └── page.tsx           # Home page
├── components/            # React components
├── lib/                   # Utility functions and database logic
│   ├── db.ts             # Database initialization and migrations
│   ├── ingest.ts         # Session ingestion logic
│   ├── queries.ts        # Database queries
│   ├── insights.ts       # LLM insights generation
│   ├── openrouter.ts     # OpenRouter API client
│   └── paths.ts          # Path configuration
├── data/                  # SQLite database (gitignored)
└── public/               # Static assets
```

## Types of Contributions

### 🐛 Bug Reports

When reporting bugs, please include:
- Clear description of the issue
- Steps to reproduce
- Expected vs actual behavior
- Environment details (OS, Node version, etc.)
- Screenshots if applicable

### ✨ Feature Requests

For feature requests, please describe:
- The problem you're trying to solve
- Your proposed solution
- Alternative solutions you've considered
- Any additional context

### 🔧 Code Contributions

#### Before You Start

- Check existing issues and PRs to avoid duplicates
- For major changes, open an issue first to discuss
- Ensure your changes align with the project's goals

#### Code Style

- Use TypeScript for all new code
- Follow existing code patterns and conventions
- Use meaningful variable and function names
- Add comments for complex logic
- Keep functions small and focused

#### Database Changes

- Add migrations in `lib/db.ts` using the `migrate()` function
- Ensure migrations are idempotent (safe to run multiple times)
- Test migrations with existing data
- Update schema documentation in README.md

#### Component Guidelines

- Use React Server Components by default
- Only use Client Components when necessary (interactivity, hooks)
- Keep components focused and reusable
- Add proper TypeScript types for props

#### Query Guidelines

- Add new queries to `lib/queries.ts`
- Use TypeScript interfaces for return types
- Optimize with appropriate indexes
- Test with large datasets
- Document complex queries

### 📝 Documentation

- Update README.md for user-facing changes
- Update IMPROVEMENTS.md for technical changes
- Add entries to CHANGELOG.md
- Update QUICK_START.md for new features
- Include code comments for complex logic

## Pull Request Process

1. **Update your branch** with the latest main:
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. **Test your changes**:
   - Run the app locally
   - Test ingestion with real data
   - Check all dashboard views
   - Verify no console errors

3. **Commit your changes**:
   ```bash
   git add .
   git commit -m "feat: add new feature"
   ```
   
   Use conventional commit messages:
   - `feat:` for new features
   - `fix:` for bug fixes
   - `docs:` for documentation
   - `style:` for formatting
   - `refactor:` for code restructuring
   - `test:` for tests
   - `chore:` for maintenance

4. **Push to your fork**:
   ```bash
   git push origin feature/your-feature-name
   ```

5. **Open a Pull Request** on GitHub:
   - Provide a clear title and description
   - Reference any related issues
   - Include screenshots for UI changes
   - List any breaking changes

6. **Address review feedback**:
   - Respond to comments
   - Make requested changes
   - Push updates to your branch

## Testing

Currently, the project uses manual testing. Contributions to add automated tests are welcome!

### Manual Testing Checklist

- [ ] Home page loads correctly
- [ ] Ingestion completes successfully
- [ ] Dashboard displays all charts
- [ ] Session detail pages work
- [ ] LLM insights toggle works (if API key configured)
- [ ] No console errors
- [ ] Responsive design works on mobile

## Areas for Contribution

Here are some areas where contributions would be especially valuable:

### High Priority
- Automated tests (unit, integration, E2E)
- Performance benchmarks
- Error handling improvements
- Accessibility improvements

### Features
- Date range filters
- Export functionality (CSV, JSON)
- Search across sessions
- Trend analysis (week-over-week, month-over-month)
- Custom dashboard layouts
- Dark mode

### Documentation
- Video tutorials
- More screenshots
- Troubleshooting guide
- API documentation

### Infrastructure
- Docker support
- CI/CD pipeline
- Deployment guides (Vercel, self-hosted)

## Questions?

If you have questions about contributing:
1. Check existing documentation
2. Search closed issues
3. Open a new issue with the "question" label

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to Augment Analytics! 🎉

