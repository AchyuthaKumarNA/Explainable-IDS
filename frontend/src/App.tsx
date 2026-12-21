import { lazy, Suspense } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import { LoaderCircle } from "lucide-react";

import MainLayout from "./layouts/MainLayout";


const Dashboard = lazy(
  () => import("./pages/Dashboard")
);

const TrafficAnalysis = lazy(
  () => import("./pages/TrafficAnalysis")
);

const BatchDetection = lazy(
  () => import("./pages/BatchDetection")
);

const ExplainableAI = lazy(
  () => import("./pages/ExplainableAI")
);

const SecurityReports = lazy(
  () => import("./pages/SecurityReports")
);

const ModelEvaluation = lazy(
  () => import("./pages/ModelEvaluation")
);

const ErrorAnalysis = lazy(
  () => import("./pages/ErrorAnalysis")
);

const TrafficSimulation = lazy(
  () => import("./pages/TrafficSimulation")
);


function PageLoader() {

  return (

    <div className="flex flex-col items-center justify-center py-24">

      <LoaderCircle
        size={42}
        className="animate-spin text-blue-400"
      />

      <p className="text-slate-400 mt-4">
        Loading module...
      </p>

    </div>

  );

}


export default function App() {

  return (

    <BrowserRouter>

      <Routes>

        <Route element={<MainLayout />}>

          <Route
            index
            element={
              <Suspense fallback={<PageLoader />}>
                <Dashboard />
              </Suspense>
            }
          />

          <Route
            path="analysis"
            element={
              <Suspense fallback={<PageLoader />}>
                <TrafficAnalysis />
              </Suspense>
            }
          />

          <Route
            path="batch"
            element={
              <Suspense fallback={<PageLoader />}>
                <BatchDetection />
              </Suspense>
            }
          />

          <Route
            path="explainability"
            element={
              <Suspense fallback={<PageLoader />}>
                <ExplainableAI />
              </Suspense>
            }
          />

          <Route
            path="reports"
            element={
              <Suspense fallback={<PageLoader />}>
                <SecurityReports />
              </Suspense>
            }
          />

          <Route
            path="evaluation"
            element={
              <Suspense fallback={<PageLoader />}>
                <ModelEvaluation />
              </Suspense>
            }
          />

          <Route
            path="errors"
            element={
              <Suspense fallback={<PageLoader />}>
                <ErrorAnalysis />
              </Suspense>
            }
          />

          <Route
            path="simulation"
            element={
              <Suspense fallback={<PageLoader />}>
                <TrafficSimulation />
              </Suspense>
            }
          />

          <Route
            path="*"
            element={
              <div className="text-center py-24">

                <h1 className="text-5xl font-bold text-white">
                  404
                </h1>

                <p className="text-slate-400 mt-4">
                  Page not found
                </p>

              </div>
            }
          />

        </Route>

      </Routes>

    </BrowserRouter>

  );

}