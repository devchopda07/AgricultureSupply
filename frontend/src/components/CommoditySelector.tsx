"use client";

type CropOption = {
  crop_id: number;
  crop_name: string;
};

type Props = {
  crops: CropOption[];
  selectedCropId: number | null;
  onChange: (id: number | null) => void;
};

export default function CommoditySelector({ crops, selectedCropId, onChange }: Props) {
  return (
    <div className="w-full max-w-[190px]">
      <label className="mb-2 block text-xs font-black text-slate-700">Select Crop</label>
      <div className="relative">
        <select
          value={selectedCropId ?? ""}
          onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}
          className="h-11 w-full appearance-none rounded-lg border border-slate-200 bg-white px-4 pr-10 text-sm font-medium text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
        >
          <option value="">{crops.length ? "Choose crop" : "No crops available"}</option>
          {crops.map((crop) => (
            <option key={crop.crop_id} value={crop.crop_id}>
              {crop.crop_name}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute inset-y-0 right-4 inline-flex items-center text-slate-400">
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor">
            <path d="M6 8l4 4 4-4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </div>
  );
}
