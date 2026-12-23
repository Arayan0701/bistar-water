
"use client";

export function IndiaSkylineSlider() {
    return (
        <section className="india-skyline">
            <div className="india-skyline-track">

                {[1, 2].map((item) => (
                    <div className="india-skyline-group" key={item}>
                        <img src="/images/footerslider/skyline-india-transparent.png" alt="" />
                    </div>
                ))}

                {[1, 2].map((item) => (
                    <div
                        className="india-skyline-group"
                        key={`duplicate-${item}`}
                        aria-hidden="true"
                    >
                        <img src="/images/footerslider/skyline-india-transparent.png" alt="" />
                    </div>
                ))}

            </div>
        </section>
    );
}
