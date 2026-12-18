export default function EmptyState({ message }: { message: string }) {
  return (
    <div className="card p-10 text-center text-sm text-infinia-anthracite">
      {message}
    </div>
  );
}
