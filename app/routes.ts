import { index, route, type RouteConfig } from '@react-router/dev/routes';

export default [
  index('routes/index.tsx'),
  route('en', 'routes/index.tsx', { id: 'home-en' }),
  route('projects/:slug', 'routes/project.tsx'),
  route('vi', 'routes/index.tsx', { id: 'home-vi' }),
  route('vi/projects/:slug', 'routes/project.tsx', { id: 'project-vi' }),
  route('*', 'routes/not-found.tsx'),
] satisfies RouteConfig;
