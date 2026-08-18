import math


def hit_rate(ranked_chunks: list[str], relevant_terms: list[str]) -> float:
    if not relevant_terms:
        return 0.0
    combined = " ".join(ranked_chunks).lower()
    hits = sum(1 for term in relevant_terms if term.lower() in combined)
    return hits / len(relevant_terms)


def precision_at_k(ranked_chunks: list[str], relevant_terms: list[str], k: int) -> float:
    if not relevant_terms or not ranked_chunks:
        return 0.0
    top = ranked_chunks[:k]
    if not top:
        return 0.0
    combined = " ".join(top).lower()
    hits = sum(1 for term in relevant_terms if term.lower() in combined)
    return hits / len(top)


def recall_at_k(ranked_chunks: list[str], relevant_terms: list[str], k: int) -> float:
    if not relevant_terms:
        return 0.0
    top = ranked_chunks[:k]
    combined = " ".join(top).lower()
    hits = sum(1 for term in relevant_terms if term.lower() in combined)
    return hits / len(relevant_terms)


def reciprocal_rank(ranked_chunks: list[str], relevant_terms: list[str]) -> float:
    if not relevant_terms:
        return 0.0
    for rank, chunk in enumerate(ranked_chunks, 1):
        combined = chunk.lower()
        if any(term.lower() in combined for term in relevant_terms):
            return 1.0 / rank
    return 0.0


def dcg_at_k(relevances: list[float], k: int) -> float:
    k = min(k, len(relevances))
    if k == 0:
        return 0.0
    score = 0.0
    for i in range(k):
        rel = relevances[i]
        if rel <= 0:
            continue
        score += rel / math.log2(i + 2)
    return score


def ndcg_at_k(ranked_chunks: list[str], relevant_terms: list[str], k: int) -> float:
    if not relevant_terms or not ranked_chunks:
        return 0.0

    relevances = []
    for chunk in ranked_chunks[:k]:
        combined = chunk.lower()
        term_hits = sum(1 for term in relevant_terms if term.lower() in combined)
        relevances.append(min(term_hits, 1))

    ideal = sorted(relevances, reverse=True)
    actual = dcg_at_k(relevances, k)
    perfect = dcg_at_k(ideal, k)
    if perfect == 0:
        return 0.0
    return actual / perfect


def compute_retrieval_metrics(
    ranked_chunks: list[str],
    relevant_terms: list[str],
    k: int = 5,
) -> dict:
    return {
        "hit_rate": hit_rate(ranked_chunks, relevant_terms),
        "precision@k": precision_at_k(ranked_chunks, relevant_terms, k),
        "recall@k": recall_at_k(ranked_chunks, relevant_terms, k),
        "mrr": reciprocal_rank(ranked_chunks, relevant_terms),
        "ndcg@k": ndcg_at_k(ranked_chunks, relevant_terms, k),
    }


def has_context(ranked_chunks: list[str], relevant_terms: list[str]) -> bool:
    if not relevant_terms:
        return False
    combined = " ".join(ranked_chunks).lower()
    return any(term.lower() in combined for term in relevant_terms)