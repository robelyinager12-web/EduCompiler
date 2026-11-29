import { Trash2 } from "lucide-react";
import { useState } from "react";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import ErrorMessage from "../../components/common/ErrorMessage";
import PageState from "../../components/common/PageState";
import { useFetch } from "../../hooks/useFetch";
import {
  deleteManagedUser,
  fetchManagedUsers,
  updateLearnerRole,
} from "../../services/adminService";
import { getErrorMessage } from "../../services/api";
import { formatDate } from "../../utils/formatDate";

const PAGE_SIZE = 10;

export default function StudentManagementPage() {
  const [page, setPage] = useState(1);
  const users = useFetch(
    () => fetchManagedUsers(page, PAGE_SIZE),
    `managed-users-${page}`,
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const items = users.data?.items ?? [];
  const total = users.data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  async function handleDelete(id: string, name: string) {
    const ok = window.confirm(
      `Delete the account of ${name}? Their programs, history and submissions are deleted too. This cannot be undone.`,
    );
    if (!ok) return;

    setActionError(null);
    setBusyId(id);
    try {
      await deleteManagedUser(id);
      // Deleting the last row of a page would leave an empty page.
      if (items.length === 1 && page > 1) setPage(page - 1);
      else users.reload();
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  async function handleRoleChange(id: string, role: "STUDENT" | "TEACHER") {
    setActionError(null);
    setBusyId(id);
    try {
      await updateLearnerRole(id, role);
      users.reload();
    } catch (err) {
      setActionError(getErrorMessage(err));
      users.reload();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="min-w-0 space-y-4 p-4 sm:p-6">
      <h1 className="break-words text-2xl leading-tight font-bold">
        Student and teacher management
      </h1>
      {actionError && <ErrorMessage message={actionError} />}

      <PageState loading={users.loading} error={users.error} onRetry={users.reload}>
        {items.length === 0 ? (
          <Card>
            <p className="text-slate-600 dark:text-slate-300">
              No students or teachers have registered yet.
            </p>
          </Card>
        ) : (
          <>
            <Card className="!p-0">
              <div
                className="w-full overflow-x-auto"
                role="region"
                aria-label="User table"
                tabIndex={0}
              >
                <table className="w-full min-w-[42rem] text-left text-sm">
                  <thead className="text-xs uppercase text-slate-500 dark:text-slate-400">
                    <tr>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Joined</th>
                      <th className="px-4 py-3">Programs</th>
                      <th className="px-4 py-3">Runs</th>
                      <th className="px-4 py-3">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    {items.map((user) => (
                      <tr key={user.id}>
                        <td className="px-4 py-2 font-medium">{user.name}</td>
                        <td className="px-4 py-2">{user.email}</td>
                        <td className="px-4 py-2">
                          <select
                            aria-label={`Role for ${user.name}`}
                            value={user.role}
                            disabled={busyId === user.id}
                            onChange={(event) =>
                              handleRoleChange(
                                user.id,
                                event.target.value as "STUDENT" | "TEACHER",
                              )
                            }
                            className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800"
                          >
                            <option value="STUDENT">Student</option>
                            <option value="TEACHER">Teacher</option>
                          </select>
                        </td>
                        <td className="px-4 py-2 whitespace-nowrap">
                          {formatDate(user.createdAt)}
                        </td>
                        <td className="px-4 py-2">{user._count.programs}</td>
                        <td className="px-4 py-2">{user._count.runs}</td>
                        <td className="px-4 py-2 text-right">
                          <Button
                            variant="secondary"
                            aria-label={`Delete ${user.name}`}
                            disabled={busyId === user.id}
                            onClick={() => handleDelete(user.id, user.name)}
                          >
                            <Trash2 size={16} />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button
                variant="secondary"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <span className="text-sm text-slate-500 dark:text-slate-400">
                Page {page} of {pages} ({total} users)
              </span>
              <Button
                variant="secondary"
                disabled={page >= pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </>
        )}
      </PageState>
    </div>
  );
}
