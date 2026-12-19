import Link from "next/link";

export default function NotFound() {
  return (
    <div className="panel">
      <h1>Такой заявки нет в списке</h1>
      <p>
        Возможно, заявка уже закрыта или удалена. Вернитесь к списку заявок.
      </p>
      <Link href="/tickets" className="btn">
        К списку заявок
      </Link>
    </div>
  );
}
