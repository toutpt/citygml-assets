<?xml version="1.0" encoding="UTF-8"?>
<!-- Minimal schema-valid CityGML 3.0 LOD2 sample: one building with a lod2Solid
     made of a single closed GML polygon (EPSG:2154, Lambert-93 / RGF93 v1). -->
<CityModel xmlns="http://www.opengis.net/citygml/3.0"
  xmlns:gml="http://www.opengis.net/gml/3.2"
  xmlns:core="http://www.opengis.net/citygml/3.0"
  xmlns:bldg="http://www.opengis.net/citygml/building/3.0"
  xmlns:xlink="http://www.w3.org/1999/xlink"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <cityObjectMember>
    <bldg:Building gml:id="building-1">
      <gml:name>Sample building</gml:name>
      <lod2Solid>
        <gml:Solid gml:id="solid-1" srsName="http://www.opengis.net/def/crs/EPSG/0/2154">
          <gml:exterior>
            <gml:Shell>
              <gml:surfaceMember>
                <gml:Polygon gml:id="poly-1">
                  <gml:exterior>
                    <gml:LinearRing>
                      <gml:posList>2400000 6700000 10 2400010 6700000 10 2400010 6700010 10 2400000 6700010 10 2400000 6700000 10</gml:posList>
                    </gml:LinearRing>
                  </gml:exterior>
                </gml:Polygon>
              </gml:surfaceMember>
            </gml:Shell>
          </gml:exterior>
        </gml:Solid>
      </lod2Solid>
    </bldg:Building>
  </cityObjectMember>
</CityModel>
