sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/ui/core/Fragment",
	"sap/ui/model/json/JSONModel",
], function (Controller, Filter, FilterOperator, Fragment, JSONModel) {
	"use strict";

	return Controller.extend("phs.hcm.zbcpanfrep.controller.Base", {
		getMe: function () {
			return new Promise(
				function (resolve, reject) {
					this.getView().getModel().callFunction("/getMe", {

						success: function (oData) {

							delete oData.getMe.__metadata;

							resolve(oData.getMe);
						},
						error: function (oError) {
							reject(oError);
						}.bind(this)
					});
				}.bind(this));
		},
		
		startKPIRefresh: function () {
			this.refreshKPI();
			
			this._kpiIntervalId = setInterval(function () {
				this.refreshKPI();
			}.bind(this), 60000);
		},
		refreshKPI: function () {
			this.getKPI().then(function (kpiData) {
				this.getModel("kpi").setData(kpiData);
				sap.ui.getCore().getEventBus().publish("zbcpanfrep", "KPIRefreshed");
			}.bind(this));
		},
		getKPI: function () {
			return new Promise(
				function (resolve, reject) {
					this.getView().getModel().callFunction("/getKPI", {
						groupId : 'getKPI',
						success: function (oData) {
							delete oData.getKPI.__metadata;
							resolve(oData.getKPI);
						},
						error: function (oError) {
							reject(oError);
						}.bind(this)
					});
				}.bind(this));
		},
		getChartData : function (aFilters) {

			var filters = aFilters;

			return new Promise(

				function (resolve, reject) {
					this.getView().getModel().read("/panfSet", {
						filters : filters,
						groupId : 'panfSet',
						success: function (oData) {
							resolve(oData.results);
						},
						error: function (oError) {
							reject(oError);
						}.bind(this)
					});
				}.bind(this));
		},
		getModel: function (name) {
			return this.getView().getModel(name);
		}
	});
});