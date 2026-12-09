import React from "react";
import collegeImg from "../../assets/collegeimg.jpg";

const Home = () => {
  return (
    <div className="w-full h-full overflow-hidden relative">
      <img
        src={collegeImg}
        alt="College Image"
        className="w-full h-full object-cover object-center block"
      />
    </div>
  );
};

export default Home;