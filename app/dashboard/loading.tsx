export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">
            🤖 Auggie Observability
          </h1>
          <p className="mt-2 text-gray-600">
            AI coding agent insights and analytics
          </p>
        </div>

        {/* Loading State */}
        <div className="flex flex-col items-center justify-center py-20">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mb-6"></div>
          <p className="text-gray-600 text-lg font-medium">Loading dashboard...</p>
          <p className="text-gray-500 text-sm mt-2">Analyzing sessions and generating insights</p>
        </div>

        {/* Skeleton Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 opacity-50">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-lg shadow p-6 border border-gray-200 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
              <div className="h-8 bg-gray-300 rounded w-1/2 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-2/3"></div>
            </div>
          ))}
        </div>

        {/* Skeleton Insights Section */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg shadow-sm p-6 border border-blue-200 mb-8 opacity-50">
          <div className="h-6 bg-blue-200 rounded w-1/3 mb-4 animate-pulse"></div>
          <div className="space-y-3">
            <div className="h-4 bg-blue-100 rounded w-full animate-pulse"></div>
            <div className="h-4 bg-blue-100 rounded w-5/6 animate-pulse"></div>
            <div className="h-4 bg-blue-100 rounded w-4/5 animate-pulse"></div>
          </div>
        </div>

        {/* Skeleton Charts */}
        <div className="space-y-8 opacity-50">
          {[1, 2].map((i) => (
            <div key={i} className="bg-white rounded-lg shadow p-6 border border-gray-200 animate-pulse">
              <div className="h-5 bg-gray-200 rounded w-1/4 mb-4"></div>
              <div className="h-64 bg-gray-100 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

