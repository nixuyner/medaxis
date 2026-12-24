(() => {
  "use strict";

  const labels = {
    metrics: "健康指标",
    analysis: "健康分析",
    body: "不适部位",
    chat: "和小禾聊聊",
    profile: "个人中心",
    "symptom-detail": "添加不适详情",
    "neck-device": "连接监测设备",
  };
  const tabIds = ["metrics", "analysis", "body", "chat", "profile"];
  const flowPages = ["body", "symptom-detail", "chat", "neck-device"];
  const numberedPages = { "01": "body", "02": "symptom-detail", "03": "chat", "04": "neck-device" };

  window.mountMedAxis = function ({ React, jsx, createRoot, screens, profilePages, icons }) {
    const { jsx: h, jsxs: children } = jsx;

    function readRoute() {
      const [key, detail] = location.hash.slice(1).split("/");
      const id = numberedPages[key] || key;
      return {
        page: Object.hasOwn(labels, id) ? id : "metrics",
        detail: id === "profile" && Object.hasOwn(profilePages, detail) ? detail : null,
        origin: id === "neck-device" && detail === "profile" ? "profile" : null,
      };
    }

    function TabIcon({ id }) {
      if (icons[id]) return h(icons[id], { size: 20 });
      const path = id === "body"
        ? "M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm-6 3 6 1 6-1m-6 1v4m0 0-3 4m3-4 3 4"
        : "M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5 8.9 8.9 0 0 1-3.4-.7l-4.4 1 1.1-4.2a8.5 8.5 0 1 1 15.2-4.6ZM8.5 12h.1m3.4 0h.1m3.4 0h.1";
      return h("svg", {
        width: 20, height: 20, viewBox: "0 0 24 24", fill: "none",
        stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round",
        strokeLinejoin: "round", "aria-hidden": true, children: h("path", { d: path }),
      });
    }

    function FlowPanel({ page, origin, navigate, draft, record }) {
      const container = React.useRef(null);
      React.useLayoutEffect(() => {
        const target = container.current;
        const go = (destination) => navigate(destination, { from: page });
        const cleanup = page === "body" || page === "symptom-detail"
          ? window.renderSymptoms(target, { page, navigate: go, symptom: draft.current })
          : window.MedAxisQinghe.mountChatDevice({
            container: target, screen: page === "chat" ? "03" : "04", navigate: go,
            record: record.current,
            back: () => go(origin === "profile" ? "profile/devices" : "symptom-detail"),
            backLabel: origin === "profile" ? "返回设备连接" : "返回添加不适详情",
          });
        return () => {
          if (typeof cleanup === "function") cleanup();
          target.replaceChildren();
        };
      }, [page, origin, navigate, draft, record]);

      return h("section", {
        className: "panel qinghe-panel",
        "aria-label": labels[page],
        children: h("div", { className: "qinghe-mount", ref: container }),
      });
    }

    function AnalysisPanel() {
      const container = React.useRef(null);
      React.useLayoutEffect(() => window.mountQingheAnalysis(container.current), []);
      return h("section", {
        className: "panel qinghe-panel",
        "aria-label": labels.analysis,
        children: h("div", { className: "qinghe-mount", ref: container }),
      });
    }

    function App() {
      const [{ page, detail, origin }, setRoute] = React.useState(readRoute);
      const draft = React.useRef({});
      const record = React.useRef(null);
      const phone = React.useRef(null);
      const focusNextPage = React.useRef(false);

      React.useEffect(() => {
        const update = () => setRoute(readRoute());
        window.addEventListener("hashchange", update);
        return () => window.removeEventListener("hashchange", update);
      }, []);

      const navigate = React.useCallback((destination, { from } = {}) => {
        // "直接告诉小禾" on the body page starts a fresh consultation, so drop any
        // snapshot left over from a previous part/record to avoid a stale card.
        if (destination === "chat" && from === "body") record.current = null;
        // Keep the consultation snapshot separate from any later edits in the detail form.
        if (destination === "chat" && draft.current.part &&
          ((from === "symptom-detail" && draft.current.saved) ||
            (from === "neck-device" && readRoute().origin !== "profile"))) {
          record.current = { ...draft.current };
        }
        if (location.hash === "#" + destination) return;
        focusNextPage.current = true;
        location.hash = destination;
      }, []);

      React.useEffect(() => {
        document.title = `${detail ? profilePages[detail] : labels[page]} · MedAxis`;
        if (focusNextPage.current) {
          focusNextPage.current = false;
          phone.current.querySelector(".qinghe-panel h1")?.setAttribute("tabindex", "-1");
          phone.current.querySelector(".qinghe-panel h1")?.focus({ preventScroll: true });
        }
      }, [page, detail]);

      function signOut() {
        draft.current = {};
        record.current = null;
        window.MedAxisQinghe?.resetChat?.();
        navigate("metrics");
      }

      const tabbed = tabIds.includes(page);
      let panel;
      if (flowPages.includes(page)) {
        panel = h(FlowPanel, { page, origin, navigate, draft, record }, page);
      } else if (page === "analysis") {
        panel = h(AnalysisPanel, {}, "analysis");
      } else if (page === "profile" && detail) {
        panel = h(screens.profileDetail, {
          page: detail,
          onBack: () => navigate("profile"),
          onOpen: (next) => navigate("profile/" + next),
          onSignOut: signOut,
        }, "profile/" + detail);
      } else {
        panel = h(screens[page], { onOpen: (next) => navigate("profile/" + next) }, page);
      }

      const nav = tabbed ? h("nav", {
        className: "tabbar qinghe-nav",
        "aria-label": "主导航",
        children: tabIds.map((id) => children("a", {
          className: id === page ? "tab is-on" : "tab",
          href: "#" + id,
          "aria-current": id === page ? "page" : undefined,
          children: [h(TabIcon, { id }), h("span", { children: labels[id] })],
        }, id)),
      }) : null;

      return h("main", {
        className: "stage",
        children: h("div", {
          className: "device",
          children: children("div", {
            className: tabbed ? "phone qinghe-has-nav" : "phone",
            ref: phone,
            children: [panel, nav],
          }),
        }),
      });
    }

    createRoot(document.getElementById("root")).render(h(React.StrictMode, { children: h(App, {}) }));
  };
})();
