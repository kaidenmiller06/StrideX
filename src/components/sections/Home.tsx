import Header from "./Header";
import hero from '../../assets/branding/hero.jpg';


function Home(){
    return(
      <div className="flex h-dvh flex-col overflow-hidden">
        <Header />
        <main className="relative isolate min-h-0 flex-1 bg-stridex-green">
          <img src={hero} alt="StrideX Hero" className="absolute inset-0 h-full w-full object-cover object-center grayscale mix-blend-multiply"/>
          <div className="absolute inset-0 bg-stridex-green mix-blend-color"/>

          <div className="relative z-10 flex h-full flex-col items-start justify-end px-6 pb-10 text-left text-white md:px-12">
            <h1 className="text-5xl font-bold md:text-6xl">Find your Stride</h1>
            <p className="mt-4 max-w-xl text-lg md:text-xl">
            StrideX is the fastest growing running community in the world! Developed by runners, for runners.
            </p>
          </div>
        </main>
      </div>
    );
}

export default Home;