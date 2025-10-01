import React from "react";

export default function FooterSection() {
  return (
    <div className="bg-[#fdf6ee] pt-0">
      {/* Gradient Section */}
      <div className="w-full bg-gradient-to-r from-orange-400 to-red-500 rounded-none flex flex-col md:flex-row items-center justify-between px-6 md:px-20 py-12 md:py-20 relative overflow-hidden">
        {/* Left: Text */}
        <div className="flex-1 text-white z-10 mb-10 md:mb-0">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Search for Recipes
            <br />
          </h2>
          <p className="text-lg md:text-xl mb-8 max-w-xl">
          Discover flavors effortlessly. CullAInary brings your favorite recipes to your fingertips with speed, simplicity, and style.
          </p>
          {/* <a
            href="#"
            className="inline-block px-8 py-3 bg-white text-orange-500 font-semibold rounded-full shadow hover:bg-orange-50 transition-colors text-lg border border-white"
          >
            Try AI Recipe Generator
          </a> */}
        </div>
        {/* Right: Illustration */}
        <div className="flex-1 flex justify-center md:justify-end z-10">
          {/* Simple browser window illustration */}
          <div className="bg-white rounded-xl shadow-lg w-80 md:w-96 h-32 md:h-40 flex flex-col justify-center p-6 relative">
            <div className="flex items-center space-x-2 mb-4">
              <span className="w-3 h-3 bg-yellow-400 rounded-full inline-block"></span>
              <span className="w-3 h-3 bg-green-400 rounded-full inline-block"></span>
              <span className="w-3 h-3 bg-teal-400 rounded-full inline-block"></span>
            </div>
            <div className="h-3 w-3/4 bg-gray-200 rounded mb-2"></div>
            <div className="h-3 w-5/6 bg-blue-100 rounded mb-2"></div>
            <div className="h-3 w-2/3 bg-gray-200 rounded"></div>
          </div>
        </div>
        {/* Decorative circles */}
        <div
          className="absolute right-0 top-0 w-64 h-64 bg-orange-300 opacity-20 rounded-full -z-0 blur-2xl"
          style={{ transform: "translate(50%,-50%)" }}
        ></div>
        <div
          className="absolute right-20 bottom-0 w-40 h-40 bg-orange-200 opacity-20 rounded-full -z-0 blur-2xl"
          style={{ transform: "translate(50%,50%)" }}
        ></div>
      </div>
      {/* Footer Bar */}
      <footer className="w-full bg-black text-white flex flex-col md:flex-row items-center justify-between px-6 md:px-20 py-4 text-sm">
        <div className="mb-2 md:mb-0 font-semibold">CulinAIry</div>
        <div>© 2025 CulinAIry. All rights reserved</div>
      </footer>
    </div>
  );
}
