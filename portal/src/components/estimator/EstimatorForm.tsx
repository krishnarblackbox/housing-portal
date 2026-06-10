"use client";
import { useForm } from "react-hook-form";
import { HouseFeatures } from "@/lib/types";

interface Props {
  onSubmit: (data: HouseFeatures) => void;
  loading: boolean;
  defaultValues?: Partial<HouseFeatures>;
}

const fields: { name: keyof HouseFeatures; label: string; step: string; placeholder: string; min: number; max?: number }[] = [
  { name: "square_footage", label: "Square Footage (sq ft)", step: "1", placeholder: "e.g. 1850", min: 1 },
  { name: "bedrooms", label: "Bedrooms", step: "1", placeholder: "e.g. 3", min: 1, max: 20 },
  { name: "bathrooms", label: "Bathrooms", step: "0.5", placeholder: "e.g. 2.0", min: 0.5, max: 20 },
  { name: "year_built", label: "Year Built", step: "1", placeholder: "e.g. 1998", min: 1800, max: 2100 },
  { name: "lot_size", label: "Lot Size (sq ft)", step: "1", placeholder: "e.g. 7500", min: 1 },
  { name: "distance_to_city_center", label: "Distance to City Center (miles)", step: "0.1", placeholder: "e.g. 5.6", min: 0 },
  { name: "school_rating", label: "School Rating (0–10)", step: "0.1", placeholder: "e.g. 8.2", min: 0, max: 10 },
];

export default function EstimatorForm({ onSubmit, loading, defaultValues }: Props) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<HouseFeatures>({
    defaultValues: defaultValues as HouseFeatures,
  });

  const validate = (data: HouseFeatures): HouseFeatures => ({
    square_footage: Number(data.square_footage),
    bedrooms: Number(data.bedrooms),
    bathrooms: Number(data.bathrooms),
    year_built: Number(data.year_built),
    lot_size: Number(data.lot_size),
    distance_to_city_center: Number(data.distance_to_city_center),
    school_rating: Number(data.school_rating),
  });

  return (
    <form onSubmit={handleSubmit((d) => onSubmit(validate(d)))} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {fields.map((f) => (
          <div key={f.name}>
            <label className="block text-sm font-medium text-slate-300 mb-1">{f.label}</label>
            <input
              {...register(f.name, {
                required: "Required",
                min: { value: f.min, message: `Min ${f.min}` },
                ...(f.max ? { max: { value: f.max, message: `Max ${f.max}` } } : {}),
              })}
              type="number"
              step={f.step}
              placeholder={f.placeholder}
              className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            />
            {errors[f.name] && (
              <p className="text-red-400 text-xs mt-1">{errors[f.name]?.message as string}</p>
            )}
          </div>
        ))}
      </div>
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm"
        >
          {loading ? "Predicting..." : "Predict Price"}
        </button>
        <button
          type="button"
          onClick={() => reset()}
          className="px-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-sm transition-colors"
        >
          Reset
        </button>
      </div>
    </form>
  );
}
