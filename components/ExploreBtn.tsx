"use client";
import Image from "next/image";

const ExploreBtn = () => {
  return (
    <button
      onClick={() => {
        console.log("click");
      }}
      type="button"
      id="explore-btn"
      className="mt-7 mx-auto"
    >
      <a href="#events">
        ExploreBtn
        <Image
          src="/icons/arrow-down.svg"
          alt="arrow-down"
          width={20}
          height={20}
        />
      </a>
    </button>
  );
};

export default ExploreBtn;
