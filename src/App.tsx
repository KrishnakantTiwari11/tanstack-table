import { useEffect, useState } from "react";
import "./App.css";
import axios from "axios";
import {
  ColumnDef,
  useReactTable,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  getFilteredRowModel,
  ColumnFiltersState,
} from "@tanstack/react-table";
import { useSearchParams } from "react-router-dom";
interface IUserData {
  id: number;
  name: string;
  email: string;
  gender: string;
}
const columns: ColumnDef<IUserData>[] = [
  {
    header: "Id",
    accessorKey: "id",
  },
  {
    header: "Name",
    accessorKey: "name",
  },
  {
    header: "Email",
    accessorKey: "email",
  },
  {
    header: "Gender",
    accessorKey: "gender",
  },
];

function App() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [userData, setUserData] = useState([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const initialPage = Number(searchParams.get("page") ?? 1) - 1;
  const initialPageSize = Number(searchParams.get("pageSize") ?? 5);

  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  useEffect(() => {
    const fetchData = async () => {
      const data = await axios.get("/publicData/data.json");
      if (data) {
        console.log("data :", data.data);
        setUserData(data.data);
      }
    };
    fetchData();
  }, []);

  const table = useReactTable({
    data: userData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      sorting,
      globalFilter,
      columnFilters,
    },
    initialState: {
      pagination: { pageIndex: initialPage, pageSize: initialPageSize },
    },
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onSortingChange: setSorting,
  });

  return (
    <>
      <h1 className="bg-green-400 w-[50vw] mx-auto rounded-4xl p-2 text-gray-500">
        user details
      </h1>
      <input
        className="border border-white m-5 rounded-4xl p-4"
        type="text"
        placeholder="Search..."
        value={globalFilter}
        onChange={(e) => setGlobalFilter(e.target.value)}
      />
      <div className="rounded-t-2xl overflow-hidden border border-gray-300">
        <table>
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="border border-white rounded-4xl p-5"
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )}
                    <div
                      className="span"
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      {header.column.getIsSorted() === "asc" && " 🔼"}
                      {header.column.getIsSorted() === "desc" && " 🔽"}
                      {!header.column.getIsSorted() && " 🔃"}
                    </div>

                    {
                      <input
                        type="text"
                        placeholder="filter"
                        value={header.column.getFilterValue() as string}
                        onChange={(e) =>
                          header.column.setFilterValue(e.target.value)
                        }
                        className="border border-white rounded-4xl p-2"
                      />
                    }
                  </th>
                ))}
              </tr>
            ))}
          </thead>

          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className="border border-white rounded-4xl p-6"
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex gap-2 mt-2">
        <button
          onClick={() => {
            const prevPage = table.getState().pagination.pageIndex - 1;
            table.setPageIndex(prevPage);
            setSearchParams({
              page: String(prevPage + 1),
              pageSize: String(table.getState().pagination.pageSize),
            });
          }}
          disabled={!table.getCanPreviousPage()}
        >
          Prev
        </button>
        <span>
          Page {table.getState().pagination.pageIndex + 1} of{" "}
          {table.getPageCount()}
        </span>

        <button
          onClick={() => {
            const nextPage = table.getState().pagination.pageIndex + 1;
            table.setPageIndex(nextPage);
            setSearchParams({
              page: String(nextPage + 1),
              pageSize: String(table.getState().pagination.pageSize),
            });
          }}
          disabled={!table.getCanNextPage()}
        >
          Next
        </button>
      </div>
    </>
  );
}

export default App;
