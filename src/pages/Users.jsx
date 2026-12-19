import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useRequest } from "../hooks/useRequest.js";
import { getUsers } from "../services/api.js";
import { fullName, initials, filterUsers } from "../utils/users.js";

function Users() {
  const { session } = useAuth();
  const [search, setSearch] = useState("");

  const token = session?.token;

  const loadUsers = useCallback((signal) => getUsers(token, signal), [token]);

  const request = useRequest(loadUsers);

  const allUsers = request.data ?? [];
  const users = filterUsers(allUsers, search);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto w-full max-w-330 px-10 py-10 max-[960px]:px-6 max-[680px]:px-4"
    >
      <p className="mb-3 text-sm text-muted">Account / Users</p>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">User directory</h1>

          <p className="mt-2 text-muted">Browse user profiles.</p>
        </div>

        {!request.loading && !request.error && (
          <span className="rounded bg-accent/30 px-3 py-2 text-sm font-semibold text-brand">
            {allUsers.length} users
          </span>
        )}
      </div>

      <section className="mt-6 rounded border border-line bg-white p-6 max-[680px]:p-4">
        <div className="mb-5 flex items-center justify-between gap-4 max-[480px]:flex-col max-[480px]:items-stretch">
          <h2 className="text-xl font-bold">All users</h2>

          <label className="relative flex w-[44%] max-w-85 items-center max-[480px]:w-full max-[480px]:max-w-none">
            <span className="sr-only">Search users</span>

            <img
              src="/images/icons/search.svg"
              alt=""
              className="pointer-events-none absolute left-3 size-4.5"
            />

            <input
              type="search"
              id="user-search"
              name="userSearch"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search users..."
              className="min-h-11 w-full rounded border border-line bg-white py-2.5 pr-3 pl-10 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand"
            />
          </label>
        </div>

        {request.loading ? (
          <p role="status" className="py-12 text-center text-muted">
            Loading users...
          </p>
        ) : request.error ? (
          <div role="alert" className="py-12 text-center">
            <h3 className="text-lg font-bold">Something went wrong</h3>

            <p className="mt-2 text-muted">{request.error}</p>

            <button
              type="button"
              onClick={request.retry}
              className="mt-5 min-h-11 cursor-pointer rounded bg-accent px-5 text-sm font-bold text-ink transition-colors hover:bg-accent-hover"
            >
              Try again
            </button>
          </div>
        ) : users.length === 0 ? (
          <div className="py-12 text-center">
            <h3 className="text-lg font-bold">No users found.</h3>

            {search.trim() && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-3 cursor-pointer text-sm font-semibold text-brand hover:underline"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-170 text-left text-sm">
              <thead className="border-b border-line text-muted">
                <tr>
                  <th scope="col" className="px-3 py-3 font-semibold">
                    Name
                  </th>

                  <th scope="col" className="px-3 py-3 font-semibold">
                    Email
                  </th>

                  <th scope="col" className="px-3 py-3 font-semibold">
                    City
                  </th>
                  <th scope="col" className="px-3 py-3 font-semibold">
                    Details
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-line">
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="transition-colors hover:bg-paper"
                  >
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent/30 font-bold text-brand"
                        >
                          {initials(user)}
                        </span>

                        <div>
                          <p className="font-bold capitalize">
                            {fullName(user)}
                          </p>

                          <p className="mt-1 text-xs text-muted">
                            {user.username ? `@${user.username}` : "—"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-4 text-muted">
                      {user.email || "—"}
                    </td>

                    <td className="px-3 py-4 text-muted capitalize">
                      {user.address.city || "—"}
                    </td>

                    <td className="px-3 py-4">
                      <Link
                        to={`/users/${user.id}`}
                        aria-label={`View profile of ${fullName(user)}`}
                        className="font-semibold whitespace-nowrap text-brand hover:underline"
                      >
                        View profile &rsaquo;
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!request.loading && !request.error && (
          <p role="status" className="mt-5 text-sm text-muted">
            Showing {users.length} of {allUsers.length} users
          </p>
        )}
      </section>
    </main>
  );
}

export default Users;
