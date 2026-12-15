interface StatCardProps {
    title: string;
    value: number;
}

export default function StatCard({ title, value }: StatCardProps) {
    return (
        <article>
            <h3>{title}</h3>
            <p>{value}</p>
        </article>
    );
}