import json
from statistics import mean
from datetime import datetime, timezone

from app.config import get_settings
from app.evaluation.dataset import EVAL_DATASET
from app.evaluation.metrics import compute_retrieval_metrics, has_context
from app.services.graph import graph_query
from app.services.retriever import QdrantRetriever
from app.services.intent import classify_intent

settings = get_settings()


def run_evaluation(quiet: bool = False) -> dict:
    rows = []
    metrics_keys = ["hit_rate", "precision@k", "recall@k", "mrr", "ndcg@k"]
    totals = {key: [] for key in metrics_keys}
    domain_ok = []
    context_ok = []
    validation_counts = {}

    for item in EVAL_DATASET:
        retriever = QdrantRetriever(top_k=settings.RAG_TOP_K)
        docs = retriever.invoke(item.question)
        ranked_chunks = [doc.page_content for doc in docs]

        metrics = compute_retrieval_metrics(ranked_chunks, item.relevant_terms, k=settings.RAG_TOP_K)
        for key in metrics_keys:
            totals[key].append(metrics[key])

        result = graph_query(item.question)
        predicted_domain = result.get("domain", classify_intent(item.question))
        is_domain_correct = predicted_domain == item.domain
        domain_ok.append(is_domain_correct)

        found_context = has_context(ranked_chunks, item.relevant_terms)
        context_ok.append(found_context)

        validation = result.get("validation", "unknown")
        validation_counts[validation] = validation_counts.get(validation, 0) + 1

        row = {
            "question": item.question,
            "expected_domain": item.domain,
            "predicted_domain": predicted_domain,
            "domain_correct": is_domain_correct,
            "context_found": found_context,
            "validation": validation,
            "sources_count": result.get("sources", []).__len__(),
            **metrics,
        }
        rows.append(row)

        if not quiet:
            print(f"\nQ: {item.question}")
            print(f"   expected_domain={item.domain} predicted_domain={predicted_domain} "
                  f"domain_correct={is_domain_correct} context_found={found_context}")
            print(f"   hit_rate={metrics['hit_rate']:.3f} precision@k={metrics['precision@k']:.3f} "
                  f"recall@k={metrics['recall@k']:.3f} mrr={metrics['mrr']:.3f} ndcg@k={metrics['ndcg@k']:.3f}")

    summary = {
        key: mean(vals) if vals else 0.0 for key, vals in totals.items()
    }
    summary["domain_accuracy"] = mean(domain_ok) if domain_ok else 0.0
    summary["context_found_rate"] = mean(context_ok) if context_ok else 0.0
    summary["validation_distribution"] = validation_counts

    report = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "dataset_size": len(rows),
        "top_k": settings.RAG_TOP_K,
        "summary": summary,
        "items": rows,
    }
    return report


from pathlib import Path


def save_report(report: dict, path: str | None = None) -> str:
    reports_dir = Path(__file__).resolve().parent.parent.parent / "eval_reports"
    reports_dir.mkdir(parents=True, exist_ok=True)
    if path is None:
        path = str(reports_dir / f"eval_report_{datetime.now(timezone.utc).strftime('%Y%m%d_%H%M%S')}.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2, ensure_ascii=False)
    return path


if __name__ == "__main__":
    report = run_evaluation()
    print("\n" + "=" * 60)
    print("EVALUATION SUMMARY")
    print("=" * 60)
    for key, value in report["summary"].items():
        if isinstance(value, dict):
            print(f"  {key}: {value}")
        else:
            print(f"  {key}: {value:.4f}" if isinstance(value, float) else f"  {key}: {value}")
    report_path = save_report(report)
    print(f"\nReport saved to: {report_path}")