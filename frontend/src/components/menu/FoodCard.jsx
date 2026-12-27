import { useState } from "react";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import { formatPrice } from "../../utils/format";

export default function FoodCard({ food, quantity, onAdd, onStep }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <Card className="flex flex-col justify-between gap-4 p-4">
      <div>
        <div className="mb-3 flex h-36 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
          {food.image && !imgFailed ? (
            <img
              src={food.image}
              alt={food.food_name}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-3xl font-bold text-slate-400" aria-hidden="true">
              {food.food_name.slice(0, 2).toUpperCase()}
            </span>
          )}
        </div>

        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900">{food.food_name}</h3>
          <Badge tone={food.availability ? "success" : "danger"}>
            {food.availability ? "Available" : "Unavailable"}
          </Badge>
        </div>

        <p className="mt-1 text-xs font-medium text-slate-500">
          {food.category_name} · {food.prep_time || "~10 min"}
        </p>
        {food.description && (
          <p className="mt-2 line-clamp-2 text-xs text-slate-600">{food.description}</p>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 pt-3">
        <span className="text-base font-bold text-slate-900">
          {formatPrice(food.price)}
        </span>

        {!food.availability ? (
          <span className="text-xs font-semibold text-slate-400">Sold out</span>
        ) : quantity > 0 ? (
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-1.5 py-1">
            <button
              type="button"
              onClick={() => onStep(food.food_id, -1)}
              aria-label={`Remove one ${food.food_name}`}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded bg-white text-sm font-bold text-slate-700 shadow-2xs hover:bg-slate-100"
            >
              −
            </button>
            <span className="min-w-5 text-center text-sm font-semibold">{quantity}</span>
            <button
              type="button"
              onClick={() => onStep(food.food_id, 1)}
              aria-label={`Add one ${food.food_name}`}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded bg-white text-sm font-bold text-slate-700 shadow-2xs hover:bg-slate-100"
            >
              +
            </button>
          </div>
        ) : (
          <Button onClick={() => onAdd(food)} className="px-3.5 py-1.5">
            Add
          </Button>
        )}
      </div>
    </Card>
  );
}
