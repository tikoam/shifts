export function Table({ columns, rows, loading, page, pageSize, total, onPageChange, onPageSizeChange, onSortChange }: any) {
  return (
    <div className="border rounded-xl overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-50">
          <tr>{columns.map((c: any) => (<th key={c.key} className="px-3 py-2 text-left">{c.title}</th>))}</tr>
        </thead>
        <tbody>
          {loading ? <tr><td className="p-4" colSpan={columns.length}>Загрузка…</td></tr> :
            rows.length ? rows.map((r: any) => (
              <tr key={r.id} className="odd:bg-white even:bg-gray-50">
                {columns.map((c: any) => (<td key={c.key} className="px-3 py-2">{r[c.key]}</td>))}
              </tr>
            )) : <tr><td className="p-4" colSpan={columns.length}>Нет данных</td></tr>
          }
        </tbody>
      </table>
      <div className="flex items-center justify-between p-3 text-sm">
        <span>Всего: {total}</span>
        <div className="space-x-2">
          <button className="px-2 py-1 border rounded" onClick={() => onPageChange(Math.max(1, page - 1))}>Назад</button>
          <span>{page}</span>
          <button className="px-2 py-1 border rounded" onClick={() => onPageChange(page + 1)}>Вперёд</button>
        </div>
      </div>
    </div>
  )
}