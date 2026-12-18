import { cx } from "@/lib/cx";
import { useDictionary } from "@/lib/i18n/LocaleProvider";

/** Two tiny mock pages so a preview shows a real page change, not a label swap. */
export function SimulatedPage({ page }: { page: 1 | 2 }) {
    const bar = "rounded-pill bg-text-subtle/25";
    const { studio } = useDictionary();

    return (
        <div
            aria-hidden="true"
            className={cx("absolute inset-0 flex flex-col", page === 1 ? "bg-bg" : "bg-surface-2")}
        >
            <div className="flex items-center justify-between px-[6%] pt-[4%]">
                <span className={cx(bar, "h-[6px] w-[14%] bg-text-subtle/50")} />
                <span className="flex w-[30%] justify-end gap-[8%]">
                    <span className={cx(bar, "h-[5px] w-[22%]")} />
                    <span className={cx(bar, "h-[5px] w-[22%]")} />
                    <span className={cx(bar, "h-[5px] w-[22%]")} />
                </span>
            </div>

            {page === 1 ? (
                <div className="flex flex-1 flex-col justify-center gap-[clamp(6px,2cqw,20px)] px-[6%]">
                    <span className="text-[clamp(14px,5.5cqw,64px)] font-semibold leading-none tracking-tight text-text/80">
                        {studio.mockHome}
                    </span>
                    <span className={cx(bar, "h-[6px] w-[46%]")} />
                    <span className={cx(bar, "h-[6px] w-[34%]")} />
                    <span className="mt-[clamp(4px,1.5cqw,14px)] h-[clamp(10px,4.5cqw,44px)] w-[18%] rounded-pill bg-text-subtle/40" />
                </div>
            ) : (
                <div className="grid flex-1 grid-cols-[1.1fr_1fr] items-center gap-[6%] px-[6%]">
                    <div className="flex flex-col gap-[clamp(6px,2cqw,20px)]">
                        <span className="text-[clamp(14px,5.5cqw,64px)] font-semibold leading-none tracking-tight text-text/80">
                            {studio.mockAbout}
                        </span>
                        <span className={cx(bar, "h-[6px] w-[90%]")} />
                        <span className={cx(bar, "h-[6px] w-[70%]")} />
                    </div>
                    <div className="aspect-[4/3] rounded-control bg-text-subtle/15" />
                </div>
            )}
        </div>
    );
}
