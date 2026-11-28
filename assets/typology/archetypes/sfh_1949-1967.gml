<?xml version="1.0" encoding="UTF-8"?>
<!-- Archetype parameters — TABULA SFH (SFH.02), period "1949 à 1967":
     footprint 9 m x 7 m, wall height 2.8 m,
     ridge height 4.5 m, roof type gabled, storeys 2.
     Prototype solid (local coords, base at z=0) stored once, instantiated twice
     via 4x4 transformation matrices. CRS: EPSG:2154. -->
<CityModel xmlns="http://www.opengis.net/citygml/3.0"
  xmlns:gml="http://www.opengis.net/gml/3.2"
  xmlns:core="http://www.opengis.net/citygml/3.0"
  xmlns:bldg="http://www.opengis.net/citygml/building/3.0"
  xmlns:xlink="http://www.w3.org/1999/xlink"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  gml:id="citymodel-archetype-sfh-1949-1967">
  <gml:name>Archétype TABULA SFH 1949 à 1967 — SFH.02 (CityGML 3.0 LOD2 ImplicitGeometry)</gml:name>
  <cityObjectMember>
    <bldg:Building gml:id="bldg-instance-1">
      <gml:name>SFH 1949 à 1967 — instance 1</gml:name>
      <lod2ImplicitRepresentation>
        <core:ImplicitGeometry gml:id="implicit-geom-instance-1">
          <core:transformationMatrix>1 0 0 2400000 0 1 0 6700000 0 0 1 0 0 0 0 1</core:transformationMatrix>
          <core:referencePoint>
            <gml:Point gml:id="refpoint-instance-1" srsName="http://www.opengis.net/def/crs/EPSG/0/2154">
              <gml:pos>0 0 0</gml:pos>
            </gml:Point>
          </core:referencePoint>
          <core:relativeGeometry>
            <gml:Solid gml:id="proto-solid-sfh" srsName="http://www.opengis.net/def/crs/EPSG/0/2154">
              <gml:exterior>
                <gml:Shell>
                  <gml:surfaceMember>
                    <gml:Polygon gml:id="proto-poly-0">
                      <gml:exterior>
                        <gml:LinearRing>
                          <gml:posList>-4.5 -3.5 0 4.5 -3.5 0 4.5 3.5 0 -4.5 3.5 0 -4.5 -3.5 0</gml:posList>
                        </gml:LinearRing>
                      </gml:exterior>
                    </gml:Polygon>
                  </gml:surfaceMember>
                  <gml:surfaceMember>
                    <gml:Polygon gml:id="proto-poly-1">
                      <gml:exterior>
                        <gml:LinearRing>
                          <gml:posList>-4.5 -3.5 0 4.5 -3.5 0 4.5 -3.5 2.8 -4.5 -3.5 2.8 -4.5 -3.5 0</gml:posList>
                        </gml:LinearRing>
                      </gml:exterior>
                    </gml:Polygon>
                  </gml:surfaceMember>
                  <gml:surfaceMember>
                    <gml:Polygon gml:id="proto-poly-2">
                      <gml:exterior>
                        <gml:LinearRing>
                          <gml:posList>4.5 -3.5 0 4.5 3.5 0 4.5 3.5 2.8 4.5 -3.5 2.8 4.5 -3.5 0</gml:posList>
                        </gml:LinearRing>
                      </gml:exterior>
                    </gml:Polygon>
                  </gml:surfaceMember>
                  <gml:surfaceMember>
                    <gml:Polygon gml:id="proto-poly-3">
                      <gml:exterior>
                        <gml:LinearRing>
                          <gml:posList>4.5 3.5 0 -4.5 3.5 0 -4.5 3.5 2.8 4.5 3.5 2.8 4.5 3.5 0</gml:posList>
                        </gml:LinearRing>
                      </gml:exterior>
                    </gml:Polygon>
                  </gml:surfaceMember>
                  <gml:surfaceMember>
                    <gml:Polygon gml:id="proto-poly-4">
                      <gml:exterior>
                        <gml:LinearRing>
                          <gml:posList>-4.5 3.5 0 -4.5 -3.5 0 -4.5 -3.5 2.8 -4.5 3.5 2.8 -4.5 3.5 0</gml:posList>
                        </gml:LinearRing>
                      </gml:exterior>
                    </gml:Polygon>
                  </gml:surfaceMember>
                  <gml:surfaceMember>
                    <gml:Polygon gml:id="proto-poly-5">
                      <gml:exterior>
                        <gml:LinearRing>
                          <gml:posList>-4.5 -3.5 2.8 4.5 -3.5 2.8 4.5 0 4.5 -4.5 0 4.5 -4.5 -3.5 2.8</gml:posList>
                        </gml:LinearRing>
                      </gml:exterior>
                    </gml:Polygon>
                  </gml:surfaceMember>
                  <gml:surfaceMember>
                    <gml:Polygon gml:id="proto-poly-6">
                      <gml:exterior>
                        <gml:LinearRing>
                          <gml:posList>4.5 3.5 2.8 -4.5 3.5 2.8 -4.5 0 4.5 4.5 0 4.5 4.5 3.5 2.8</gml:posList>
                        </gml:LinearRing>
                      </gml:exterior>
                    </gml:Polygon>
                  </gml:surfaceMember>
                  <gml:surfaceMember>
                    <gml:Polygon gml:id="proto-poly-7">
                      <gml:exterior>
                        <gml:LinearRing>
                          <gml:posList>-4.5 -3.5 2.8 -4.5 3.5 2.8 -4.5 0 4.5 -4.5 -3.5 2.8</gml:posList>
                        </gml:LinearRing>
                      </gml:exterior>
                    </gml:Polygon>
                  </gml:surfaceMember>
                  <gml:surfaceMember>
                    <gml:Polygon gml:id="proto-poly-8">
                      <gml:exterior>
                        <gml:LinearRing>
                          <gml:posList>4.5 3.5 2.8 4.5 -3.5 2.8 4.5 0 4.5 4.5 3.5 2.8</gml:posList>
                        </gml:LinearRing>
                      </gml:exterior>
                    </gml:Polygon>
                  </gml:surfaceMember>
                </gml:Shell>
              </gml:exterior>
            </gml:Solid>
          </core:relativeGeometry>
        </core:ImplicitGeometry>
      </lod2ImplicitRepresentation>
      <bldg:class>1000</bldg:class>
      <bldg:function>RESIDENTIAL</bldg:function>
      <bldg:roofType>GABLED_ROOF</bldg:roofType>
      <bldg:storeysAboveGround>2</bldg:storeysAboveGround>
    </bldg:Building>
  </cityObjectMember>
  <cityObjectMember>
    <bldg:Building gml:id="bldg-instance-2">
      <gml:name>SFH 1949 à 1967 — instance 2</gml:name>
      <lod2ImplicitRepresentation>
        <core:ImplicitGeometry gml:id="implicit-geom-instance-2">
          <core:transformationMatrix>0 -1 0 2400020 1 0 0 6700000 0 0 1 0 0 0 0 1</core:transformationMatrix>
          <core:referencePoint>
            <gml:Point gml:id="refpoint-instance-2" srsName="http://www.opengis.net/def/crs/EPSG/0/2154">
              <gml:pos>0 0 0</gml:pos>
            </gml:Point>
          </core:referencePoint>
          <core:relativeGeometry xlink:href="#proto-solid-sfh"/>
        </core:ImplicitGeometry>
      </lod2ImplicitRepresentation>
      <bldg:class>1000</bldg:class>
      <bldg:function>RESIDENTIAL</bldg:function>
      <bldg:roofType>GABLED_ROOF</bldg:roofType>
      <bldg:storeysAboveGround>2</bldg:storeysAboveGround>
    </bldg:Building>
  </cityObjectMember>
</CityModel>
