import Link from "next/link";

export default function NotFound() {
  return (
    <div className="panel max-w-xl p-5">
      <h1 className="text-lg font-semibold text-gray-900">
        Такой заявки нет в списке
      </h1>
      <p className="mt-2 text-sm leading-6 text-gray-600">
        Возможно, заявка уже закрыта или удалена. Вернитесь к списку заявок.
      </p>
      <Link href="/tickets" className="btn btn-primary mt-4">
        К списку заявок
      </Link>
    </div>
  );
}
